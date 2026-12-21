import { describe, expect, it } from "vitest";
import fallback from "@/data/fallback.json";
import { VISA_POLICY_EVIDENCE } from "@/data/visa-evidence";
import { applyVerifiedAccessOverrides } from "./passport";
import type { DataSnapshot } from "./types";
import { getVisaRelationshipEvidence } from "./visa-evidence";
import { readVisaPolicyClock } from "./visa-policy-clock";

const snapshot = fallback as DataSnapshot;
const belarusRule = "pass426-by-european-ordinary-passport-waiver-2027";

describe("Pass 426 year-end visa waiver extensions", () => {
  const cases = [
    ["CN", "BR", "brazil-china-ordinary-passports-vivis-exemption", "pass426-br-china-ordinary-passport-vivis-waiver-through-2028", "2026-12-31", "2027-01-01", "2028-12-31", "2029-01-01"],
    ["CN", "PH", "philippines-china-14-day-ordinary-passport-visa-free", "pass426-ph-china-14-day-visa-free-through-january-2028", "2027-01-15", "2027-01-16", "2028-01-15", "2028-01-16"],
    ["FR", "BY", "belarus-temporary-european-ordinary-passport-visa-free", belarusRule, "2026-12-31", "2027-01-01", "2027-12-31", "2028-01-01"],
  ] as const;

  it.each(cases)("preserves continuity and limits the %s → %s override to the reviewed dates", (passport, destination, prior, next, priorEnd, start, end, after) => {
    const proof = VISA_POLICY_EVIDENCE.find(({ id }) => id === next);
    expect(proof).toMatchObject({ status: "visa_free", effectiveFrom: start, effectiveTo: end });
    const before = getVisaRelationshipEvidence(passport, destination, "visa_free", priorEnd);
    expect(before.supportsCurrentStatus).toBe(true);
    expect(before.policies).toContainEqual(expect.objectContaining({ id: prior, effectiveTo: priorEnd }));
    expect(before.policies).toContainEqual(proof);
    expect(before.upcomingPolicy).toBeUndefined(); // This does not change the access label.

    const detail = snapshot.passports[passport];
    const stale = { ...detail, statuses: { ...detail.statuses, [destination]: "visa_required" as const } };
    for (const date of [start, end]) {
      expect(applyVerifiedAccessOverrides(detail, readVisaPolicyClock(Date.parse(`${date}T12:00:00Z`))).statuses[destination]).toBe("visa_free");
      expect(applyVerifiedAccessOverrides(stale, readVisaPolicyClock(Date.parse(`${date}T12:00:00Z`))).statuses[destination]).toBe("visa_free");
      expect(getVisaRelationshipEvidence(passport, destination, "visa_free", date).supportsCurrentStatus).toBe(true);
    }
    expect(applyVerifiedAccessOverrides(stale, readVisaPolicyClock(Date.parse(`${after}T12:00:00Z`))).statuses[destination]).toBe("visa_required");
  });

  it("keeps Brazil's repeat-stay counting unspecified and retains the Philippines' 14-day allowance", () => {
    const brazil = getVisaRelationshipEvidence("CN", "BR", "visa_free", "2027-01-01");
    expect(brazil.allowedStays).toEqual([]);
    expect(brazil.policies[0]?.conditions?.join(" ")).toContain("does not specify how repeat visits are counted");
    const philippines = getVisaRelationshipEvidence("CN", "PH", "visa_free", "2027-01-16");
    expect(philippines.allowedStays).toEqual([{ basis: "per_visit", maxDays: 14, label: "Up to 14 days; not extendible or convertible" }]);
    expect(philippines.policies[0]?.conditions?.join(" ")).toContain("Mactan-Cebu International Airport");
    for (const [passport, destination] of [["HK", "PH"], ["MO", "BR"], ["BR", "CN"]]) {
      const evidence = getVisaRelationshipEvidence(passport, destination, snapshot.passports[passport].statuses[destination], "2027-02-01");
      expect(evidence.policies.some(({ id }) => id.startsWith("pass426-"))).toBe(false);
    }
  });

  it("applies Belarus's distinct per-entry stays only to the 37-passport continuation", () => {
    const policy = VISA_POLICY_EVIDENCE.find(({ id }) => id === belarusRule);
    expect(policy?.passportCodes).toHaveLength(37);
    for (const code of policy!.passportCodes!) {
      const stay = getVisaRelationshipEvidence(code, "BY", "visa_free", "2027-01-01").allowedStays;
      expect(stay).toEqual(expect.arrayContaining([
        expect.objectContaining({ basis: "per_entry", maxDays: ["LT", "LV", "PL"].includes(code) ? 90 : 30 }),
        expect.objectContaining({ basis: "calendar_period", maxDays: 90 }),
      ]));
    }
    const northMacedonia = getVisaRelationshipEvidence("MK", "BY", "visa_free", "2027-01-01");
    expect(northMacedonia.supportsCurrentStatus).toBe(true);
    expect(northMacedonia.policies).not.toContainEqual(policy);
  });
});
