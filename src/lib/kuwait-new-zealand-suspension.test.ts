import { afterEach, describe, expect, it, vi } from "vitest";
import fallback from "@/data/fallback.json";
import { applyAccessOverrides } from "./passport";
import type { DataSnapshot } from "./types";
import { evidenceRelationshipPairs, getVisaRelationshipEvidence } from "./visa-evidence";
import { hasUpcomingVisaCutover, readVisaPolicyClock, visaCutoverCacheControl } from "./visa-policy-clock";

const snapshot = fallback as DataSnapshot;
const start = Date.parse("2026-11-12T10:59:00Z");
const end = Date.parse("2027-02-11T10:59:00Z");
const rule = "pass425-nz-kuwait-ordinary-visitor-visa-suspension";

afterEach(() => vi.useRealTimers());

describe("Kuwait–New Zealand temporary visa-waiver suspension", () => {
  it("applies exactly from 23:59 NZDT and ends at 23:59 NZDT", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const scores: number[] = [];
    for (const [instant, date, expected] of [
      [start - 1, "2026-11-11", "eta"],
      [start, "2026-11-12", "visa_required"],
      [end - 1, "2027-02-11", "visa_required"],
      [end, "2027-02-12", "eta"],
    ] as const) {
      vi.setSystemTime(instant);
      const clock = readVisaPolicyClock();
      expect(clock.dateFor("KW", "NZ")).toBe(date);
      expect(clock.dateFor("QA", "NZ")).toBe(clock.utcDate);
      expect(clock.dateFor("NZ", "KW")).toBe(clock.utcDate);
      const passport = applyAccessOverrides(snapshot.passports.KW, clock);
      scores.push(passport.mobilityScore);
      expect(passport.statuses.NZ).toBe(expected);
      expect(getVisaRelationshipEvidence("KW", "NZ", expected).supportsCurrentStatus).toBe(true);
      expect(getVisaRelationshipEvidence("KW", "NZ", expected === "eta" ? "visa_required" : "eta")
        .supportsCurrentStatus).toBe(false);
    }
    expect(scores[1]).toBe(scores[0] - 1);
    expect(scores[2]).toBe(scores[1]);
    expect(scores[3]).toBe(scores[0]);
    expect(readVisaPolicyClock(start - 1).cacheKey).not.toBe(readVisaPolicyClock(start).cacheKey);
    expect(readVisaPolicyClock(end - 1).cacheKey).not.toBe(readVisaPolicyClock(end).cacheKey);
  });

  it("preserves evidence and the normal Qatar route without copying the old stay to Kuwait", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-14T12:00:00Z"));
    const evidence = getVisaRelationshipEvidence("KW", "NZ", "visa_required");
    expect(evidence.allowedStays).toEqual([]);
    expect(evidence.policies).toContainEqual(expect.objectContaining({ id: rule }));
    expect(evidence.policies).toContainEqual(expect.objectContaining({ status: "eta", effectiveTo: "2026-11-11" }));
    expect(evidence.upcomingPolicy).toMatchObject({ status: "eta", effectiveFrom: "2027-02-12" });
    expect(evidence.upcomingPolicy?.summary).toContain("23:59 NZDT on 11 February 2027");
    const entries = evidenceRelationshipPairs(snapshot.manifest).filter(({ passport, destination }) =>
      passport.code === "KW" && destination.code === "NZ");
    expect(entries.map(({ status }) => status)).toEqual(["visa_required"]);
    expect(getVisaRelationshipEvidence("QA", "NZ", "eta").supportsCurrentStatus).toBe(true);
    expect(hasUpcomingVisaCutover("KW", "NZ")).toBe(true);
  });

  it("limits the old route's browser and CDN cache at either transition", () => {
    const original = "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400";
    for (const instant of [start, end]) {
      expect(visaCutoverCacheControl(original, instant - 5_000, instant - 5_000))
        .toBe("public, max-age=5, s-maxage=5, stale-while-revalidate=0");
      expect(visaCutoverCacheControl(original, instant - 1, instant)).toBe("private, no-store");
    }
  });
});
