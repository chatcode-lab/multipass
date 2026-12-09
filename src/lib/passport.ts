import {
  ACCESS_STATUSES,
  REGIONS,
  type AccessStatus,
  type ComparisonCell,
  type ComparisonResult,
  type Destination,
  type ImprovementResult,
  type PassportAccess,
  type PassportSet,
  type PassportSummary,
  type Region,
  type SnapshotManifest,
  type SourceCountry,
  type SourcePassportDetail,
} from "./types";
import { VERIFIED_ACCESS_OVERRIDES } from "@/data/access-overrides";
import { getReviewedUnknownOverrides } from "@/data/reviewed-unknown-overrides";
import { ACCESS_EASE_WEIGHT, canonicalCountryName, slugifyCountry } from "./passport-shared";
import { readVisaPolicyClock } from "./visa-policy-clock";

export { ACCESS_EASE_WEIGHT, STATUS_META, slugifyCountry } from "./passport-shared";

const SCORED_STATUSES = new Set<AccessStatus>([
  "citizenship",
  "visa_free",
  "eta",
  "visa_on_arrival",
]);

const DESTINATION_NAME_OVERRIDES: Partial<Record<string, string>> = {
  // The upstream label confuses ISO MF (French Saint Martin) with ISO SX
  // (Dutch Sint Maarten). Keep the catalog identity authoritative here.
  MF: "Saint Martin (French part)",
};

export const MAX_PASSPORT_SETS = 5;
export const MAX_PASSPORTS_PER_SET = 10;
export const MAX_IMPROVEMENT_PASSPORTS = 10;

export function normalizeCode(value: string): string {
  return value.trim().toUpperCase();
}

export function normalizeRegion(value: string): Region {
  const region = value.trim().toUpperCase() as Region;
  if (!REGIONS.includes(region)) {
    throw new Error(`Unsupported region: ${value}`);
  }
  return region;
}

export function buildDestinationCatalog(countries: SourceCountry[]): Destination[] {
  const destinations = countries.map((country) => {
    const code = normalizeCode(country.code);
    return {
      code,
      name: DESTINATION_NAME_OVERRIDES[code] ?? canonicalCountryName(code, country.country),
      region: normalizeRegion(country.region),
    };
  });

  const uniqueCodes = new Set(destinations.map(({ code }) => code));
  if (destinations.length !== 227 || uniqueCodes.size !== destinations.length) {
    throw new Error(
      `Expected 227 unique destinations, received ${destinations.length} (${uniqueCodes.size} unique)`,
    );
  }

  return destinations.sort((a, b) => a.name.localeCompare(b.name));
}

function assignStatuses(
  target: Record<string, AccessStatus>,
  entries: { code: string }[],
  status: AccessStatus,
): void {
  for (const entry of entries) {
    const code = normalizeCode(entry.code);
    const existing = target[code];
    if (existing && existing !== status) {
      throw new Error(`Destination ${code} appears in both ${existing} and ${status}`);
    }
    target[code] = status;
  }
}

export function normalizePassportDetail(
  detail: SourcePassportDetail,
  destinations: Destination[],
): PassportAccess {
  const code = normalizeCode(detail.code);
  const statuses: Record<string, AccessStatus> = {};

  assignStatuses(statuses, detail.visa_required ?? [], "visa_required");
  assignStatuses(statuses, detail.visa_online ?? [], "evisa");
  assignStatuses(statuses, detail.visa_on_arrival ?? [], "visa_on_arrival");
  assignStatuses(statuses, detail.electronic_travel_authorisation ?? [], "eta");
  assignStatuses(statuses, detail.visa_free_access ?? [], "visa_free");

  const destinationCodes = new Set(destinations.map((destination) => destination.code));
  for (const statusCode of Object.keys(statuses)) {
    if (!destinationCodes.has(statusCode)) {
      throw new Error(`${code} contains unknown destination ${statusCode}`);
    }
  }

  // A few upstream records classify the issuer's own country as visa-free while
  // most omit it. Normalize both shapes to an explicit citizenship status.
  delete statuses[code];

  if (Object.keys(statuses).length !== destinations.length - 1) {
    throw new Error(
      `${code} must contain every non-home destination exactly once; received ${Object.keys(statuses).length}`,
    );
  }

  statuses[code] = "citizenship";
  return applyAccessOverrides({
    code,
    name: canonicalCountryName(code, detail.country),
    statuses,
    mobilityScore: calculateMobilityScore(statuses),
  });
}

export function normalizePassportAccessIdentity(detail: PassportAccess): PassportAccess {
  const name = canonicalCountryName(detail.code, detail.name);
  return name === detail.name ? detail : { ...detail, name };
}

export function applyVerifiedAccessOverrides(detail: PassportAccess, clock = readVisaPolicyClock()): PassportAccess {
  const applicable = VERIFIED_ACCESS_OVERRIDES.filter(({ passportCode, destinationCode, effectiveFrom, effectiveTo }) => {
    if (passportCode !== detail.code) return false;
    const today = clock.dateFor(passportCode, destinationCode);
    return (!effectiveFrom || effectiveFrom <= today) && (!effectiveTo || effectiveTo >= today);
  });
  if (!applicable.length) return detail;

  const statuses = { ...detail.statuses };
  let changed = false;
  for (const override of applicable) {
    // Synthetic tests and partial import tools may intentionally use a reduced
    // destination catalog. Complete production snapshots validate their full
    // destination set before reaching this point.
    if (!statuses[override.destinationCode]) continue;
    if (statuses[override.destinationCode] === override.status) continue;
    statuses[override.destinationCode] = override.status;
    changed = true;
  }

  return changed ? { ...detail, statuses, mobilityScore: calculateMobilityScore(statuses) } : detail;
}

export function applyAccessOverrides(detail: PassportAccess, clock = readVisaPolicyClock()): PassportAccess {
  const verifiedDetail = applyVerifiedAccessOverrides(detail, clock);
  const applicable = getReviewedUnknownOverrides(clock.utcDate).filter(({ passportCode }) => passportCode === verifiedDetail.code);
  if (!applicable.length) return verifiedDetail;

  const statuses = { ...verifiedDetail.statuses };
  let changed = false;
  for (const override of applicable) {
    // Do not mask a future upstream correction or a stronger verified override.
    // Withhold only the exact imported category whose evidence is unresolved.
    if (statuses[override.destinationCode] !== override.rejectedStatus) continue;
    statuses[override.destinationCode] = "unknown";
    changed = true;
  }

  return changed
    ? { ...verifiedDetail, statuses, mobilityScore: calculateMobilityScore(statuses) }
    : verifiedDetail;
}

export function reconcileManifestPassportDetails(
  manifest: SnapshotManifest,
  details: Record<string, PassportAccess>,
): SnapshotManifest {
  const correctedScores = new Map(
    manifest.passports.map((passport) => [passport.code, details[passport.code]?.mobilityScore ?? passport.mobilityScore]),
  );
  const destinations = manifest.destinations.map((destination) => {
    const name = DESTINATION_NAME_OVERRIDES[destination.code]
      ?? canonicalCountryName(destination.code, destination.name);
    return name === destination.name ? destination : { ...destination, name };
  });
  const identitiesChanged = destinations.some((destination, index) => destination !== manifest.destinations[index])
    || manifest.passports.some((passport) => {
      const name = canonicalCountryName(passport.code, passport.name);
      return name !== passport.name || slugifyCountry(name) !== passport.slug;
    });
  const scoresChanged = manifest.passports.some(
    (passport) => correctedScores.get(passport.code) !== passport.mobilityScore,
  );
  if (!identitiesChanged && !scoresChanged) return manifest;

  const ranks = denseRankByScore(correctedScores.values());
  return {
    ...manifest,
    destinations,
    passports: manifest.passports
      .map((passport) => {
        const name = canonicalCountryName(passport.code, passport.name);
        const mobilityScore = correctedScores.get(passport.code) ?? passport.mobilityScore;
        return {
          ...passport,
          name,
          slug: slugifyCountry(name),
          mobilityScore,
          rank: ranks.get(mobilityScore) ?? passport.rank,
        };
      })
      .sort((first, second) => first.rank - second.rank || second.mobilityScore - first.mobilityScore || first.name.localeCompare(second.name)),
  };
}

export function calculateMobilityScore(statuses: Record<string, AccessStatus>): number {
  const accessible = Object.values(statuses).filter((status) => SCORED_STATUSES.has(status)).length;
  return Math.max(0, accessible - 1);
}

export function buildPassportSummaries(
  countries: SourceCountry[],
  details: Record<string, PassportAccess>,
): PassportSummary[] {
  return buildPassportSummariesFromScores(
    countries,
    Object.fromEntries(Object.entries(details).map(([code, detail]) => [code, detail.mobilityScore])),
  );
}

export function buildPassportSummariesFromScores(
  countries: SourceCountry[],
  scores: Record<string, number>,
): PassportSummary[] {
  const issuers = countries.filter((country) => country.has_data);
  if (issuers.length !== 199) {
    throw new Error(`Expected 199 passport issuers, received ${issuers.length}`);
  }

  const orderedScores = [...new Set(Object.values(scores))].sort((a, b) => b - a);

  return issuers
    .map((country) => {
      const code = normalizeCode(country.code);
      const mobilityScore = scores[code];
      if (mobilityScore === undefined) throw new Error(`Missing normalized passport score for ${code}`);
      const name = canonicalCountryName(code, country.country);
      return {
        code,
        name,
        slug: slugifyCountry(name),
        region: normalizeRegion(country.region),
        mobilityScore,
        rank: orderedScores.indexOf(mobilityScore) + 1,
      };
    })
    .sort((a, b) => a.rank - b.rank || b.mobilityScore - a.mobilityScore || a.name.localeCompare(b.name));
}

export function rankEquivalent(score: number, passports: PassportSummary[]): number {
  const higherScores = new Set(
    passports.filter((passport) => passport.mobilityScore > score).map((passport) => passport.mobilityScore),
  );
  return higherScores.size + 1;
}

export function denseRankByScore(scores: Iterable<number>): Map<number, number> {
  return new Map(
    [...new Set(scores)]
      .sort((first, second) => second - first)
      .map((score, index) => [score, index + 1]),
  );
}

export function parsePassportSets(values: string[], validCodes: Set<string>): PassportSet[] {
  return values.slice(0, MAX_PASSPORT_SETS).flatMap((value) => {
    const codes = [...new Set(value.split(",").map(normalizeCode))]
      .filter((code) => validCodes.has(code))
      .slice(0, MAX_PASSPORTS_PER_SET);
    return codes.length > 0 ? [{ codes }] : [];
  });
}

function bestCell(codes: string[], destinationCode: string, details: Record<string, PassportAccess>): ComparisonCell {
  let bestStatus: AccessStatus = "unknown";
  let via: string[] = [];

  for (const code of codes) {
    const status = details[code]?.statuses[destinationCode] ?? "unknown";
    const isPreferredHomeLabel =
      ACCESS_EASE_WEIGHT[status] === ACCESS_EASE_WEIGHT[bestStatus] &&
      status === "citizenship" &&
      bestStatus !== "citizenship";
    if (ACCESS_EASE_WEIGHT[status] > ACCESS_EASE_WEIGHT[bestStatus] || isPreferredHomeLabel) {
      bestStatus = status;
      via = [code];
    } else if (status === bestStatus) {
      via.push(code);
    }
  }

  return { status: bestStatus, via };
}

export function comparePassportSets(
  sets: PassportSet[],
  manifest: SnapshotManifest,
  details: Record<string, PassportAccess>,
): ComparisonResult {
  if (sets.length === 0 || sets.length > MAX_PASSPORT_SETS) {
    throw new Error("Choose between one and five passport sets");
  }

  const summaries = new Map(manifest.passports.map((passport) => [passport.code, passport]));
  for (const set of sets) {
    if (set.codes.length === 0 || set.codes.length > MAX_PASSPORTS_PER_SET) {
      throw new Error("Each set must contain between one and ten passports");
    }
    for (const code of set.codes) {
      if (!summaries.has(code) || !details[code]) throw new Error(`Unknown passport code: ${code}`);
    }
  }

  const rows = manifest.destinations.map((destination) => {
    const cells = sets.map((set) => bestCell(set.codes, destination.code, details));
    return {
      destination,
      cells,
      isEqual: cells.every(
        (cell) => ACCESS_EASE_WEIGHT[cell.status] === ACCESS_EASE_WEIGHT[cells[0]?.status ?? "unknown"],
      ),
    };
  });

  const scenarios = sets.map((set, index) => {
    const cells = rows.map((row) => row.cells[index]);
    const statusCounts = Object.fromEntries(ACCESS_STATUSES.map((status) => [status, 0])) as Record<
      AccessStatus,
      number
    >;
    for (const cell of cells) statusCounts[cell.status] += 1;
    const accessible = cells.filter((cell) => SCORED_STATUSES.has(cell.status)).length;
    const mobilityScore = Math.max(0, accessible - 1);
    const names = set.codes.map((code) => summaries.get(code)?.name ?? code);

    return {
      id: `set-${index + 1}`,
      codes: set.codes,
      name: names.join(" + "),
      mobilityScore,
      rankEquivalent: rankEquivalent(mobilityScore, manifest.passports),
      statusCounts,
    };
  });

  return { scenarios, rows, checkedAt: manifest.checkedAt };
}

export function improvePassportSets(
  sets: PassportSet[],
  manifest: SnapshotManifest,
  details: Record<string, PassportAccess>,
): ImprovementResult {
  if (sets.length === 0 || sets.length > MAX_PASSPORT_SETS) {
    throw new Error("Choose between one and five ordered passport sets");
  }

  const summaries = new Map(manifest.passports.map((passport) => [passport.code, passport]));
  const allCodes = sets.flatMap((set) => set.codes);
  if (allCodes.length > MAX_IMPROVEMENT_PASSPORTS) {
    throw new Error(`Choose no more than ${MAX_IMPROVEMENT_PASSPORTS} passports across the sequence`);
  }
  if (new Set(allCodes).size !== allCodes.length) {
    throw new Error("Each passport can appear only once in an improvement sequence");
  }
  for (const set of sets) {
    if (set.codes.length === 0 || set.codes.length > MAX_PASSPORTS_PER_SET) {
      throw new Error("Each stage must contain between one and ten passports");
    }
    for (const code of set.codes) {
      if (!summaries.has(code) || !details[code]) throw new Error(`Unknown passport code: ${code}`);
    }
  }

  const cumulativeSets: PassportSet[] = [];
  const cumulativeCodes: string[] = [];
  for (const set of sets) {
    cumulativeCodes.push(...set.codes);
    cumulativeSets.push({ codes: [...cumulativeCodes] });
  }
  const cumulativeComparison = comparePassportSets(cumulativeSets, manifest, details);

  const stages = cumulativeComparison.scenarios.map((scenario, index) => {
    const previousCells = index > 0 ? cumulativeComparison.rows.map((row) => row.cells[index - 1]) : [];
    const currentCells = cumulativeComparison.rows.map((row) => row.cells[index]);
    const gainedDestinationCodes = manifest.destinations
      .filter((_, destinationIndex) => {
        const currentStatus = currentCells[destinationIndex]?.status ?? "unknown";
        const previousStatus = previousCells[destinationIndex]?.status ?? "unknown";
        return SCORED_STATUSES.has(currentStatus) && !SCORED_STATUSES.has(previousStatus);
      })
      .map((destination) => destination.code);
    const names = sets[index].codes.map((code) => summaries.get(code)?.name ?? code);
    const cumulativeAccessibleDestinations = currentCells.filter((cell) => SCORED_STATUSES.has(cell.status)).length;
    return {
      id: `stage-${index + 1}`,
      addedCodes: [...sets[index].codes],
      cumulativeCodes: [...scenario.codes],
      name: names.join(" + "),
      cumulativeAccessibleDestinations,
      mobilityScore: scenario.mobilityScore,
      rankEquivalent: scenario.rankEquivalent,
      marginalEasyDestinations: index === 0 ? cumulativeAccessibleDestinations : gainedDestinationCodes.length,
      gainedDestinationCodes,
    };
  });

  const rows = cumulativeComparison.rows.map((row) => {
    const cells = row.cells.map((cell, index) => {
      const previousStatus = index > 0 ? row.cells[index - 1]?.status ?? "unknown" : "unknown";
      return {
        ...cell,
        improved: index > 0 && ACCESS_EASE_WEIGHT[cell.status] > ACCESS_EASE_WEIGHT[previousStatus],
        scoreGain: index > 0 && SCORED_STATUSES.has(cell.status) && !SCORED_STATUSES.has(previousStatus),
      };
    });
    return {
      destination: row.destination,
      cells,
      hasImprovement: cells.some((cell) => cell.improved),
      hasScoreGain: cells.some((cell) => cell.scoreGain),
    };
  });

  return { stages, rows, checkedAt: manifest.checkedAt };
}
