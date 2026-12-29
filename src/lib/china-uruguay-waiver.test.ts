import { afterEach, describe, expect, it, vi } from "vitest";
import fallback from "@/data/fallback.json";
import { applyAccessOverrides } from "./passport";
import type { DataSnapshot } from "./types";
import { getVisaRelationshipEvidence, visaRelationshipHref } from "./visa-evidence";
import { indexableRelationshipPairs, relationshipIsIndexable } from "./visa-indexing";
import { visaRelationshipMarkdown } from "./visa-markdown";
import { readVisaPolicyClock, visaCutoverCacheControl } from "./visa-policy-clock";

const snapshot = fallback as DataSnapshot;
const passport = snapshot.manifest.passports.find(({ code }) => code === "CN")!;
const destination = snapshot.manifest.destinations.find(({ code }) => code === "UY")!;
const cutoff = Date.parse("2027-01-01T03:00:00Z");
const rule = "pass428-uy-china-ordinary-chip-passport-conditional-visa-waiver";
const prior = "uruguay-named-and-explicit-residual-ordinary-passports-advance-visa-before-2026-12-31";

afterEach(() => vi.useRealTimers());

describe("China–Uruguay January 2027 conditional waiver", () => {
  it("keeps the previous baseline until midnight in Uruguay, then shows conditional evidence without increasing the score", () => {
    const before = readVisaPolicyClock(cutoff - 1);
    const after = readVisaPolicyClock(cutoff);
    expect(before.dateFor("CN", "UY")).toBe("2026-12-31");
    expect(after.dateFor("CN", "UY")).toBe("2027-01-01");
    expect(before.dateFor("CN", "BR")).toBe("2027-01-01");
    expect(after.cacheKey).not.toBe(before.cacheKey);

    const current = applyAccessOverrides(snapshot.passports.CN, before);
    const next = applyAccessOverrides(snapshot.passports.CN, after);
    expect(current.statuses.UY).toBe("visa_required");
    expect(next.statuses).toEqual({ ...current.statuses, UY: "unknown" });
    expect(next.mobilityScore).toBe(current.mobilityScore);
    const today = getVisaRelationshipEvidence("CN", "UY", current.statuses.UY, before.dateFor("CN", "UY"));
    expect(today.evidenceLevel).toBe("exact");
    expect(today.allowedStays).toEqual([]);
    expect(today.upcomingConditional.map(({ id }) => id)).toEqual([rule]);
    const future = getVisaRelationshipEvidence("CN", "UY", next.statuses.UY, after.dateFor("CN", "UY"));
    expect(future).toMatchObject({ evidenceLevel: "conditional", supportsCurrentStatus: false, upcomingConditional: [] });
    expect(future.allowedStays).toEqual([expect.objectContaining({ maxDays: 90, basis: "per_visit" })]);
    expect(future.policies).toContainEqual(expect.objectContaining({ id: prior, effectiveTo: "2026-12-31" }));
    expect(getVisaRelationshipEvidence("CN", "UY", "visa_required", "2027-01-01").supportsCurrentStatus).toBe(false);
    expect(getVisaRelationshipEvidence("IN", "UY", "visa_required", "2027-01-01").supportsCurrentStatus).toBe(true);
    expect(getVisaRelationshipEvidence("MO", "UY", "visa_free", "2027-01-01").conditional.map(({ id }) => id)).not.toContain(rule);
  });

  it("publishes the relevant canonical URL and dated Markdown on both sides of the cutoff", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    for (const [instant, slug, heading] of [
      [cutoff - 1, "/china-uruguay-visa", "## Upcoming conditional access"],
      [cutoff, "/china-uruguay-status-unknown", "### Historical policy"],
    ] as const) {
      vi.setSystemTime(instant);
      const china = applyAccessOverrides(snapshot.passports.CN);
      const evidence = getVisaRelationshipEvidence("CN", "UY", china.statuses.UY);
      expect(relationshipIsIndexable(evidence)).toBe(true);
      const pairs = indexableRelationshipPairs(snapshot.manifest, { CN: china }, passport.region)
        .filter((pair) => pair.passport.code === "CN" && pair.destination.code === "UY");
      expect(pairs.map((pair) => visaRelationshipHref(pair.passport, pair.destination, pair.status))).toEqual([slug]);
      const markdown = visaRelationshipMarkdown(snapshot.manifest, passport, destination, china.statuses.UY, evidence);
      expect(markdown).toContain(heading);
      expect(markdown).toContain("Port of Carmelo");
      expect(markdown).toContain("https://medios.presidencia.gub.uy/legal/2026/resoluciones/12/mrree_548.pdf");
    }
    expect(visaCutoverCacheControl("public, max-age=600, s-maxage=3600", cutoff - 5_000, cutoff - 5_000))
      .toBe("public, max-age=5, s-maxage=5, stale-while-revalidate=0");
  });
});
