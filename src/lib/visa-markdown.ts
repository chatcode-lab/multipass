import type { OfficialVisaSource, VisaPolicyEvidence } from "@/data/visa-evidence";
import { STATUS_META } from "./passport";
import { absoluteUrl, escapeMarkdown } from "./markdown";
import type { AccessStatus, Destination, PassportSummary, SnapshotManifest } from "./types";
import { allowedStayApplies, correctionRecheckNote, destinationSlug, visaRelationshipHref, type VisaRelationshipEvidence } from "./visa-evidence";
import { isCurrentEvidence } from "./visa-indexing";

function readableDate(value: string): string {
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${value}T00:00:00Z`));
}

function policyMarkdown(policy: VisaPolicyEvidence, sources: Map<string, OfficialVisaSource>, passportCode?: string): string {
  const date = policy.effectiveFrom ?? policy.announcedOn;
  const period = policy.effectiveTo
    ? `${date ? `${readableDate(date)} – ` : "Through "}${readableDate(policy.effectiveTo)}`
    : date ? readableDate(date) : "Current official route";
  const conditions = policy.conditions?.map((condition) => `  - ${escapeMarkdown(condition)}`).join("\n") ?? "";
  const sourceLines = policy.sourceIds.flatMap((sourceId) => {
    const source = sources.get(sourceId);
    return source ? [`  - [${escapeMarkdown(source.publisher)}: ${escapeMarkdown(source.title)}](${source.url})`] : [];
  }).join("\n");
  const stays = policy.allowedStays
    ?.filter((rule) => !passportCode || allowedStayApplies(rule, passportCode))
    .map((rule) => `  - Allowed stay: **${escapeMarkdown(rule.label)}**${rule.notes?.map((note) => `\n    - ${escapeMarkdown(note)}`).join("") ?? ""}`)
    .join("\n") ?? "";
  return `- **${period} — ${escapeMarkdown(policy.title)}** (${STATUS_META[policy.status].label})
  ${escapeMarkdown(policy.summary)}
${stays ? `${stays}\n` : ""}${conditions ? `${conditions}\n` : ""}  Official ${policy.sourceIds.length === 1 ? "source" : "sources"}:
${sourceLines}`;
}

export function visaRelationshipMarkdown(
  manifest: SnapshotManifest,
  passport: PassportSummary,
  destination: Destination,
  status: AccessStatus,
  evidence: VisaRelationshipEvidence,
): string {
  const statusMeta = STATUS_META[status];
  const sources = new Map(evidence.sources.map((source) => [source.id, source]));
  const application = evidence.policies.find((policy) => policy.status === status && isCurrentEvidence(policy, evidence.asOf) && policy.application)?.application;
  const upcoming = evidence.upcomingConditional.map((item) => {
    const conditions = item.conditions?.map((condition) => `- ${escapeMarkdown(condition)}`) ?? [];
    const citations = item.sourceIds.flatMap((id) => {
      const source = sources.get(id);
      return source ? [`- [${escapeMarkdown(source.title)}](${source.url})`] : [];
    });
    return [`### ${escapeMarkdown(item.title)}`, "", escapeMarkdown(item.summary), "", ...conditions, "", ...citations].join("\n");
  }).join("\n\n");
  const currentConditional = evidence.conditional.filter((item) => isCurrentEvidence(item, evidence.asOf));
  const conditional = !evidence.supportsCurrentStatus && currentConditional.length
    ? `Official sources characterize this relationship, but the applicable route depends on the traveller, documents, or official interpretation and cannot safely be reduced to one rank-grade category.\n\n${currentConditional.map((item) => `- **${escapeMarkdown(item.title)}**\n  ${escapeMarkdown(item.summary)}\n  - Reason: ${escapeMarkdown(item.reason.replaceAll("_", " "))}\n  - Possible routes: ${item.possibleStatuses.map((possibleStatus) => STATUS_META[possibleStatus].label).join(", ")}${item.conditions?.map((condition) => `\n  - ${escapeMarkdown(condition)}`).join("") ?? ""}\n  - Official sources:\n${item.sourceIds.flatMap((id) => {
      const source = sources.get(id);
      return source ? [`    - [${escapeMarkdown(source.publisher)}: ${escapeMarkdown(source.title)}](${source.url})`] : [];
    }).join("\n")}`).join("\n\n")}`
    : "";
  const correction = evidence.reviewedUnknown
    ? `The imported **${STATUS_META[evidence.reviewedUnknown.rejectedStatus].label}** classification is withheld pending clarification of the official evidence.

${escapeMarkdown(evidence.reviewedUnknown.reason)}

No single replacement category has been established. ${correctionRecheckNote(evidence.reviewedUnknown)}

Official ${evidence.sources.length === 1 ? "source" : "sources"}:
${evidence.sources.map((source) => `- [${escapeMarkdown(source.publisher)}: ${escapeMarkdown(source.title)}](${source.url})`).join("\n")}`
    : "";
  const history = conditional ? evidence.policies.filter((item) => item.effectiveTo && item.effectiveTo < evidence.asOf) : [];
  const historicalTimeline = history.length
    ? `### Historical policy\n\n${history.map((policy) => policyMarkdown(policy, sources, passport.code)).join("\n\n")}` : "";
  const timeline = [conditional, correction, historicalTimeline].filter(Boolean).join("\n\n") || (evidence.policies.length
    ? evidence.policies.map((policy) => policyMarkdown(policy, sources, passport.code)).join("\n\n")
    : "No official-source timeline has been completed for this relationship. The page remains excluded from search indexing until review is complete.");
  const evidenceStatus = evidence.supportsCurrentStatus
    ? "official evidence collected"
    : evidence.evidenceLevel === "conditional"
      ? "officially characterized; traveller-specific rule"
    : evidence.reviewedUnknown
      ? "imported classification withheld; replacement route unresolved"
      : "official-source review pending";
  return `# ${escapeMarkdown(passport.name)} passport to ${escapeMarkdown(destination.name)}: ${evidence.supportsCurrentStatus ? statusMeta.label : "Visa requirements"}

${evidence.supportsCurrentStatus
  ? `Current access classification: **${statusMeta.label}** — ${statusMeta.description}.`
  : `Ranking dataset label: **${statusMeta.label}**. This is not a verified passport-wide entry rule. Read the conditions and official sources before relying on that label.`}

Access data checked ${readableDate(manifest.checkedAt.slice(0, 10))}. Evidence status: **${evidenceStatus}**.

${evidence.upcomingPolicy ? `**Upcoming change:** ${escapeMarkdown(evidence.upcomingPolicy.summary)}\n\n` : ""}This page concerns ordinary short visits unless an official source states otherwise. Authorities apply the current rule, and individual circumstances can change the applicable treatment.

${upcoming ? `## Upcoming conditional access\n\n${upcoming}\n\n` : ""}${evidence.allowedStays.length ? `## Allowed stay

${evidence.allowedStays.map((rule) => `- **${escapeMarkdown(rule.label)}**${rule.maxDays ? ` (machine-readable maximum: ${rule.maxDays} days)` : ""}${rule.notes?.map((note) => `\n  - ${escapeMarkdown(note)}`).join("") ?? ""}`).join("\n")}

Stay limits describe the cited visitor rule, not guaranteed admission or extensions. The source-faithful label controls if it differs from the normalized number.

` : ""}## Evidence timeline

${timeline}

${application ? `## How to apply

${application.processingTime ?? "Follow the current instructions on the official portal."}

${application.steps.map((step, index) => `${index + 1}. ${escapeMarkdown(step)}`).join("\n")}

[${escapeMarkdown(application.label)}](${application.url})

` : ""}## Useful links

- [HTML evidence page](${absoluteUrl(visaRelationshipHref(passport, destination, status))})
- [${escapeMarkdown(passport.name)} passport access](${absoluteUrl(`/passport/${passport.slug}`)})
- [All passport requirements for ${escapeMarkdown(destination.name)}](${absoluteUrl(`/destination/${destinationSlug(destination)}`)})
- [Dataset license](${absoluteUrl("/data-license")})`;
}

export function destinationVisaMarkdown(
  manifest: SnapshotManifest,
  destination: Destination,
  rows: readonly { passport: PassportSummary; status: AccessStatus }[],
  policies: readonly VisaPolicyEvidence[],
  officialSources: readonly OfficialVisaSource[],
): string {
  const sourceMap = new Map(officialSources.map((source) => [source.id, source]));
  const groups = Object.entries(STATUS_META).map(([status, meta]) => {
    const statusRows = rows.filter((row) => row.status === status);
    if (!statusRows.length) return "";
    return `## ${meta.label} (${statusRows.length})

${statusRows.map(({ passport }) => `- [${escapeMarkdown(passport.name)}](${absoluteUrl(visaRelationshipHref(passport, destination, status as AccessStatus))})`).join("\n")}`;
  }).filter(Boolean).join("\n\n");
  const timeline = policies.length
    ? policies.map((policy) => policyMarkdown(policy, sourceMap)).join("\n\n")
    : "Official-source timeline collection has not started for this destination.";
  return `# ${escapeMarkdown(destination.name)} visa requirements by passport

Current entry categories for ${manifest.passports.length} passport nationalities. Access data checked ${readableDate(manifest.checkedAt.slice(0, 10))}.

Each relationship link exposes its current status, evidence history, and official application route where available.

${groups}

## Official evidence timeline

${timeline}

## Useful links

- [HTML destination page](${absoluteUrl(`/destination/${destinationSlug(destination)}`)})
- [All destinations](${absoluteUrl("/destinations")})
- [Dataset license](${absoluteUrl("/data-license")})`;
}
