import { afterEach, describe, expect, it, vi } from "vitest";
import fallback from "@/data/fallback.json";
import { buildEvidenceStatusRegion } from "./evidence-status";
import { applyAccessOverrides, reconcileManifestPassportDetails } from "./passport";
import type { DataSnapshot } from "./types";
import { evidenceRelationshipPairs, getVisaRelationshipEvidence, visaRelationshipHref } from "./visa-evidence";
import { visaRelationshipMarkdown } from "./visa-markdown";
import { hasUpcomingVisaCutover, readVisaPolicyClock, visaCutoverCacheControl } from "./visa-policy-clock";

const snapshot = fallback as DataSnapshot;
const beforeMalaysia = "2026-12-31T15:59:59.999Z";
const fromMalaysia = "2026-12-31T16:00:00.000Z";
const beforeTurkiye = "2026-12-06T20:59:59.999Z";
const fromTurkiye = "2026-12-06T21:00:00.000Z";
const malaysiaPolicy = "pass424-my-indian-ordinary-short-visit-evisa";
const defaultCache = "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400";

function at(iso: string) {
  vi.setSystemTime(new Date(iso));
  return readVisaPolicyClock();
}

afterEach(() => vi.useRealTimers());

describe("December ordinary-passport cutovers", () => {
  it("switches Montenegro to a prior visa on Türkiye's effective date only", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const before = at(beforeTurkiye);
    const previous = applyAccessOverrides(snapshot.passports.ME, before);
    expect(previous.statuses.TR).toBe("visa_free");
    expect(getVisaRelationshipEvidence("ME", "TR", "visa_free").supportsCurrentStatus).toBe(true);

    const after = at(fromTurkiye);
    expect(after.utcDate).toBe("2026-12-06");
    const current = applyAccessOverrides(snapshot.passports.ME, after);
    expect(current.statuses.TR).toBe("visa_required");
    expect(current.mobilityScore).toBe(previous.mobilityScore - 1);
    expect(applyAccessOverrides(snapshot.passports.TR, after).statuses.ME)
      .toBe(applyAccessOverrides(snapshot.passports.TR, before).statuses.ME);
    const evidence = getVisaRelationshipEvidence("ME", "TR", "visa_required");
    expect(evidence.supportsCurrentStatus).toBe(true);
    expect(evidence.allowedStays).toEqual([]);
    expect(evidence.policies).toContainEqual(expect.objectContaining({ status: "visa_free", effectiveTo: "2026-12-06" }));
    expect(getVisaRelationshipEvidence("ME", "TR", "visa_free").supportsCurrentStatus).toBe(false);
    expect(getVisaRelationshipEvidence("AL", "TR", "visa_free").supportsCurrentStatus).toBe(true);
  });

  it("announces the Malaysia eVisa while the waiver and its score are still active", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const before = at(beforeMalaysia);
    const india = snapshot.manifest.passports.find(({ code }) => code === "IN")!;
    const malaysia = snapshot.manifest.destinations.find(({ code }) => code === "MY")!;
    const old = applyAccessOverrides(snapshot.passports.IN, before);
    expect(old.statuses.MY).toBe("visa_free");
    expect(hasUpcomingVisaCutover("IN", "MY")).toBe(true);
    const oldEvidence = getVisaRelationshipEvidence("IN", "MY", old.statuses.MY);
    expect(oldEvidence).toMatchObject({
      asOf: "2026-12-31",
      supportsCurrentStatus: true,
      upcomingPolicy: { id: malaysiaPolicy, status: "evisa", effectiveFrom: "2027-01-01" },
    });
    const markdown = visaRelationshipMarkdown(snapshot.manifest, india, malaysia, old.statuses.MY, oldEvidence);
    expect(markdown).toContain("Current access classification: **Visa-free**");
    expect(markdown).toContain("**Upcoming change:**");
    expect(markdown).not.toContain("## How to apply");

    const after = at(fromMalaysia);
    expect(after.utcDate).toBe("2026-12-31");
    expect(after.cacheKey).not.toBe(before.cacheKey);
    expect(after.dateFor("GB", "MY")).toBe(before.utcDate);
    expect(hasUpcomingVisaCutover("IN", "MY")).toBe(false);
    const current = applyAccessOverrides(snapshot.passports.IN, after);
    expect(current.statuses.MY).toBe("evisa");
    expect(current.mobilityScore).toBe(old.mobilityScore - 1);
    expect(reconcileManifestPassportDetails(snapshot.manifest, { IN: current }).passports
      .find(({ code }) => code === "IN")?.mobilityScore).toBe(current.mobilityScore);
    expect(visaRelationshipHref(india, malaysia, current.statuses.MY)).toBe("/india-malaysia-evisa");
    const evidence = getVisaRelationshipEvidence("IN", "MY", current.statuses.MY);
    expect(evidence).toMatchObject({ asOf: "2027-01-01", supportsCurrentStatus: true, allowedStays: [] });
    expect(evidence.upcomingPolicy).toBeUndefined();
    expect(getVisaRelationshipEvidence("IN", "MY", "visa_free").supportsCurrentStatus).toBe(false);
    expect(visaRelationshipMarkdown(snapshot.manifest, india, malaysia, current.statuses.MY, evidence))
      .toContain("## How to apply");
    const entries = evidenceRelationshipPairs(snapshot.manifest).filter(({ passport, destination }) =>
      passport.code === "IN" && destination.code === "MY");
    expect(entries.map(({ status }) => status)).toEqual(["evisa"]);
    const matrix = buildEvidenceStatusRegion(snapshot.manifest, { IN: current }, "ASIA");
    const match = matrix.rows.find(({ passportCode }) => passportCode === "IN")!;
    expect(match.cells[matrix.destinations.findIndex(({ code }) => code === "MY")].slice(0, 2)).toEqual(["evisa", 1]);
  });

  it("bounds ordinary and stale response reuse to the next cutover", () => {
    const end = Date.parse(fromMalaysia);
    expect(visaCutoverCacheControl(defaultCache, end - 7_200_000, end - 7_200_000))
      .toBe("public, max-age=600, s-maxage=3600, stale-while-revalidate=3600");
    expect(visaCutoverCacheControl(defaultCache, end - 5_000, end - 5_000))
      .toBe("public, max-age=5, s-maxage=5, stale-while-revalidate=0");
    expect(visaCutoverCacheControl(defaultCache, end - 1, end)).toBe("private, no-store");
    expect(visaCutoverCacheControl(defaultCache, end, end))
      .toBe("public, max-age=600, s-maxage=3600, stale-while-revalidate=36000"); // Next cutover: Uruguay in eleven hours.
    const uruguay = Date.parse("2027-01-01T03:00:00Z");
    expect(visaCutoverCacheControl(defaultCache, uruguay, uruguay)).toBe(defaultCache);
    expect(visaCutoverCacheControl("no-store", end - 5_000, end - 5_000)).toBe("no-store");
  });
});
