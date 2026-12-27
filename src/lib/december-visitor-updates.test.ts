import { describe, expect, it } from "vitest";
import fallback from "@/data/fallback.json";
import { applyAccessOverrides } from "./passport";
import type { DataSnapshot } from "./types";
import { getVisaRelationshipEvidence } from "./visa-evidence";
import { readVisaPolicyClock } from "./visa-policy-clock";

const snapshot = fallback as DataSnapshot;
const originalUkRule = "uk-standard-visitor-visa-nationals-current-evisa-2026";
const newUkRule = "pass427-gb-eritrea-ordinary-visitor-visa-grants-suspended";
const mongoliaRule = "pass427-mn-south-korea-tourist-waiver-through-2027";

describe("Pass 427 ordinary visitor changes", () => {
  it("changes only Eritrea's UK route at the precise decision cutoff and keeps the old rule in history", () => {
    const instant = Date.parse("2026-12-10T15:00:00Z");
    const before = readVisaPolicyClock(instant - 1);
    const after = readVisaPolicyClock(instant);
    expect(before.dateFor("ER", "GB")).toBe("2026-12-09");
    expect(after.dateFor("ER", "GB")).toBe("2026-12-10");
    expect(before.cacheKey).not.toBe(after.cacheKey);
    expect(before.dateFor("ET", "GB")).toBe("2026-12-10");
    const previous = applyAccessOverrides(snapshot.passports.ER, before);
    const current = applyAccessOverrides(snapshot.passports.ER, after);
    expect(previous.statuses.GB).toBe("evisa");
    expect(current.statuses).toEqual({ ...previous.statuses, GB: "entry_restricted" });
    expect(current.mobilityScore).toBe(previous.mobilityScore);
    expect(applyAccessOverrides(snapshot.passports.ET, after).statuses.GB).toBe("evisa");
    expect(getVisaRelationshipEvidence("ER", "GB", "evisa", before.dateFor("ER", "GB")).supportsCurrentStatus).toBe(true);
    expect(getVisaRelationshipEvidence("ER", "GB", "evisa", after.dateFor("ER", "GB")).supportsCurrentStatus).toBe(false);
    const evidence = getVisaRelationshipEvidence("ER", "GB", "entry_restricted", after.dateFor("ER", "GB"));
    expect(evidence.supportsCurrentStatus).toBe(true);
    expect(evidence.allowedStays).toEqual([]);
    expect(evidence.policies).toContainEqual(expect.objectContaining({ id: newUkRule, effectiveFrom: "2026-12-10" }));
    expect(evidence.policies).toContainEqual(expect.objectContaining({ id: `${originalUkRule}-before-2026-12-09`, effectiveTo: "2026-12-09" }));
  });

  it("continues the Korean tourist waiver without carrying a nearby cohort into 2027", () => {
    const korea = snapshot.passports.KR;
    const stale = { ...korea, statuses: { ...korea.statuses, MN: "visa_required" as const } };
    expect(getVisaRelationshipEvidence("KR", "MN", "visa_free", "2026-12-31").supportsCurrentStatus).toBe(true);
    for (const date of ["2027-01-01", "2027-12-31"]) {
      const evidence = getVisaRelationshipEvidence("KR", "MN", "visa_free", date);
      expect(evidence.supportsCurrentStatus).toBe(true);
      expect(evidence.allowedStays).toContainEqual(expect.objectContaining({ maxDays: 90, basis: "per_visit" }));
      expect(applyAccessOverrides(stale, readVisaPolicyClock(Date.parse(`${date}T12:00:00Z`))).statuses.MN).toBe("visa_free");
    }
    expect(getVisaRelationshipEvidence("KR", "MN", "visa_free", "2028-01-01").supportsCurrentStatus).toBe(false);
    for (const [passport, destination] of [["GB", "MN"], ["MN", "KR"]]) {
      const evidence = getVisaRelationshipEvidence(passport, destination, snapshot.passports[passport].statuses[destination], "2027-01-01");
      expect(evidence.policies).not.toContainEqual(expect.objectContaining({ id: mongoliaRule }));
    }
  });
});
