import {
  CONDITIONAL_VISA_EVIDENCE,
  OFFICIAL_VISA_SOURCES,
  VISA_POLICY_EVIDENCE,
  type AllowedStayRule,
  type ConditionalVisaEvidence,
  type OfficialVisaSource,
  type VisaPolicyEvidence,
} from "@/data/visa-evidence";
import { getReviewedUnknownOverride, type ReviewedUnknownOverride } from "@/data/reviewed-unknown-overrides";
import type { AccessStatus, Destination, PassportSummary, SnapshotManifest } from "./types";
import { readVisaPolicyClock } from "./visa-policy-clock";
export {
  couldBeVisaRelationshipSlug,
  destinationSlug,
  resolvePassportBySlug,
  resolveDestinationBySlug,
  resolveVisaRelationshipSlug,
  VISA_STATUS_SLUGS,
  visaRelationshipHref,
  visaRelationshipSlug,
  type ResolvedVisaRelationship,
} from "./visa-urls";
const SOURCE_BY_ID = new Map(OFFICIAL_VISA_SOURCES.map((source) => [source.id, source]));

export interface VisaRelationshipEvidence {
  asOf: string;
  policies: VisaPolicyEvidence[];
  upcomingPolicy?: VisaPolicyEvidence;
  upcomingConditional: ConditionalVisaEvidence[];
  conditional: ConditionalVisaEvidence[];
  sources: OfficialVisaSource[];
  supportsCurrentStatus: boolean;
  evidenceLevel: "exact" | "conditional" | "rejected" | "pending";
  allowedStays: AllowedStayRule[];
  reviewedAt?: string;
  reviewedUnknown?: ReviewedUnknownOverride;
}

export function policyApplies(policy: VisaPolicyEvidence, passportCode: string, destinationCode: string): boolean {
  if (!policy.destinationCodes.includes(destinationCode)) return false;
  if (policy.passportCodes && !policy.passportCodes.includes(passportCode)) return false;
  if (policy.excludedPassportCodes?.includes(passportCode)) return false;
  return true;
}

export function conditionalEvidenceApplies(
  evidence: ConditionalVisaEvidence,
  passportCode: string,
  destinationCode: string,
): boolean {
  return evidence.destinationCodes.includes(destinationCode)
    && evidence.passportCodes.includes(passportCode)
    && !evidence.excludedPassportCodes?.includes(passportCode);
}

export function allowedStayApplies(rule: AllowedStayRule, passportCode: string): boolean {
  if (rule.passportCodes && !rule.passportCodes.includes(passportCode)) return false;
  return !rule.excludedPassportCodes?.includes(passportCode);
}

function activeDuring(
  item: Pick<VisaPolicyEvidence | ConditionalVisaEvidence, "effectiveFrom" | "effectiveTo">,
  asOf: string,
): boolean {
  return (!item.effectiveFrom || item.effectiveFrom <= asOf)
    && (!item.effectiveTo || item.effectiveTo >= asOf);
}

export function getVisaRelationshipEvidence(
  passportCode: string,
  destinationCode: string,
  currentStatus: AccessStatus,
  asOf = readVisaPolicyClock().dateFor(passportCode, destinationCode),
): VisaRelationshipEvidence {
  const reviewedUnknown = currentStatus === "unknown"
    ? getReviewedUnknownOverride(passportCode, destinationCode, asOf)
    : undefined;
  const policies = VISA_POLICY_EVIDENCE
    .filter((policy) =>
      policyApplies(policy, passportCode, destinationCode)
      && (policy.status === currentStatus || Boolean(policy.effectiveTo)
        || Boolean(policy.effectiveFrom && policy.effectiveFrom > asOf && policy.announcedOn && policy.announcedOn <= asOf))
    )
    .sort((first, second) => (second.effectiveFrom ?? second.announcedOn ?? "").localeCompare(first.effectiveFrom ?? first.announcedOn ?? ""));
  const conditional = CONDITIONAL_VISA_EVIDENCE
    .filter((item) => conditionalEvidenceApplies(item, passportCode, destinationCode)
      && item.sourceIds.every((id) => {
        const source = SOURCE_BY_ID.get(id);
        return source && source.reviewedAt <= asOf;
      }))
    .sort((first, second) => (second.effectiveFrom ?? second.announcedOn ?? "").localeCompare(first.effectiveFrom ?? first.announcedOn ?? ""));
  const sourceIds = new Set([
    ...policies.flatMap((policy) => [...policy.sourceIds]),
    ...conditional.flatMap((item) => [...item.sourceIds]),
    ...(reviewedUnknown?.sourceIds ?? []),
  ]);
  const sources = [...sourceIds].flatMap((id) => {
    const source = SOURCE_BY_ID.get(id);
    return source ? [source] : [];
  });
  const reviewedAt = sources.map((source) => source.reviewedAt).sort().at(-1);
  const supportsCurrentStatus = policies.some((policy) =>
    policy.status === currentStatus && activeDuring(policy, asOf)
  );
  const activeConditional = conditional.filter((item) => activeDuring(item, asOf));
  const allowedStays = [
    ...policies.filter((policy) => policy.status === currentStatus && activeDuring(policy, asOf)),
    ...activeConditional,
  ]
    .flatMap((item) => item.allowedStays?.filter((rule) => allowedStayApplies(rule, passportCode)) ?? [])
    .filter((rule, index, items) => items.findIndex((candidate) =>
      candidate.label === rule.label
      && candidate.basis === rule.basis
      && candidate.maxDays === rule.maxDays
      && candidate.withinDays === rule.withinDays
    ) === index);
  return {
    asOf,
    policies,
    upcomingPolicy: policies
      .filter((policy) => policy.status !== currentStatus && policy.effectiveFrom && policy.effectiveFrom > asOf
        && policy.announcedOn && policy.announcedOn <= asOf)
      .at(-1),
    upcomingConditional: conditional.filter((item) => item.effectiveFrom && item.effectiveFrom > asOf
      && item.announcedOn && item.announcedOn <= asOf),
    conditional,
    sources,
    supportsCurrentStatus,
    evidenceLevel: supportsCurrentStatus
      ? "exact"
      : activeConditional.length
        ? "conditional"
        : reviewedUnknown
          ? "rejected"
          : "pending",
    allowedStays,
    reviewedAt,
    reviewedUnknown,
  };
}

/** Identical research-deadline wording for people and Markdown clients. */
export function correctionRecheckNote(
  correction: ReviewedUnknownOverride,
  asOf = new Date().toISOString().slice(0, 10),
): string {
  const format = (value: string) => new Intl.DateTimeFormat("en", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
  const last = correction.lastRecheckedAt ? `Last recheck: ${format(correction.lastRecheckedAt)}. ` : "";
  const target = correction.recheckBy < asOf
    ? `Further verification remains overdue (previous target: ${format(correction.recheckBy)}).`
    : `Next recheck target: ${format(correction.recheckBy)}.`;
  return `${last}${target} Research targets are not legal expiry dates.`;
}

export function policiesForDestination(destinationCode: string): VisaPolicyEvidence[] {
  return VISA_POLICY_EVIDENCE
    .filter((policy) => policy.destinationCodes.includes(destinationCode))
    .sort((first, second) => (second.effectiveFrom ?? second.announcedOn ?? "").localeCompare(first.effectiveFrom ?? first.announcedOn ?? ""));
}

export function officialSourcesForPolicies(policies: readonly VisaPolicyEvidence[]): OfficialVisaSource[] {
  const ids = new Set(policies.flatMap((policy) => [...policy.sourceIds]));
  return [...ids].flatMap((id) => {
    const source = SOURCE_BY_ID.get(id);
    return source ? [source] : [];
  });
}

export function evidenceRelationshipPairs(
  manifest: SnapshotManifest,
  asOf?: string,
): Array<{ passport: PassportSummary; destination: Destination; status: AccessStatus }> {
  const clock = readVisaPolicyClock();
  const pairs = new Map<string, { passport: PassportSummary; destination: Destination; status: AccessStatus }>();
  for (const policy of VISA_POLICY_EVIDENCE) {
    for (const destinationCode of policy.destinationCodes) {
      const destination = manifest.destinations.find((entry) => entry.code === destinationCode);
      if (!destination) continue;
      for (const passport of manifest.passports) {
        if (!policyApplies(policy, passport.code, destinationCode)) continue;
        if (!activeDuring(policy, asOf ?? clock.dateFor(passport.code, destinationCode))) continue;
        pairs.set(`${passport.code}:${destinationCode}:${policy.status}`, { passport, destination, status: policy.status });
      }
    }
  }
  return [...pairs.values()];
}
