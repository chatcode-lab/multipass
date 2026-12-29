import type { AccessStatus } from "@/lib/types";
import { REVIEWED_ALLOWED_STAYS } from "./allowed-stay-evidence";
import reviewedVisaEvidence from "./reviewed-visa-evidence.json";

export type OfficialSourceKind = "law" | "government-guidance" | "official-portal" | "official-dataset";

export interface OfficialVisaSource {
  id: string;
  title: string;
  url: string;
  publisher: string;
  jurisdiction: string;
  kind: OfficialSourceKind;
  language: string;
  reviewedAt: string;
}

export interface VisaApplicationGuide {
  url: string;
  label: string;
  processingTime?: string;
  steps: readonly string[];
}

export type AllowedStayBasis =
  | "per_visit"
  | "per_entry"
  | "rolling_period"
  | "calendar_period"
  | "authority_discretion";

/**
 * A source-faithful visitor stay limit. `maxDays` is present only when the
 * source gives an unambiguous number of days; `label` remains authoritative.
 * Passport scoping lets one official schedule carry different limits without
 * flattening them into a misleading destination-wide value.
 */
export interface AllowedStayRule {
  label: string;
  basis: AllowedStayBasis;
  maxDays?: number;
  withinDays?: number;
  passportCodes?: readonly string[];
  excludedPassportCodes?: readonly string[];
  notes?: readonly string[];
}

export type ConditionalAccessReason =
  | "document_dependent"
  | "demographic_dependent"
  | "route_dependent"
  | "purpose_dependent"
  | "authority_discretion"
  | "conflicting_official_sources"
  | "official_schedule_incomplete"
  | "other";

/**
 * Official evidence that characterizes a relationship but cannot support one
 * rank-grade AccessStatus for every ordinary-passport holder. These records
 * improve research coverage without silently changing scores.
 */
export interface ConditionalVisaEvidence {
  id: string;
  title: string;
  summary: string;
  reason: ConditionalAccessReason;
  destinationCodes: readonly string[];
  passportCodes: readonly string[];
  excludedPassportCodes?: readonly string[];
  possibleStatuses: readonly Exclude<AccessStatus, "citizenship" | "unknown">[];
  effectiveFrom?: string;
  announcedOn?: string;
  effectiveTo?: string;
  conditions?: readonly string[];
  sourceIds: readonly string[];
  allowedStays?: readonly AllowedStayRule[];
}

export interface VisaPolicyEvidence {
  id: string;
  title: string;
  summary: string;
  status: AccessStatus;
  destinationCodes: readonly string[];
  passportCodes?: readonly string[];
  excludedPassportCodes?: readonly string[];
  effectiveFrom?: string;
  announcedOn?: string;
  effectiveTo?: string;
  conditions?: readonly string[];
  sourceIds: readonly string[];
  application?: VisaApplicationGuide;
  allowedStays?: readonly AllowedStayRule[];
}

const REVIEWED_VISA_EVIDENCE = reviewedVisaEvidence as unknown as {
  batchIds: readonly string[];
  sources: readonly OfficialVisaSource[];
  policies: readonly VisaPolicyEvidence[];
  conditional?: readonly ConditionalVisaEvidence[];
};

export const BERMUDA_2026_VISITOR_POLICIES = REVIEWED_VISA_EVIDENCE.policies.filter(({ id }) => [
  "pass415-bm-2026-bona-fide-visitor-visa-free",
  "pass415-bm-2026-hong-kong-macao-visitor-exceptions",
  "pass415-bm-2026-controlled-nationalities-required-authorization",
].includes(id));
if (BERMUDA_2026_VISITOR_POLICIES.length !== 3) throw new Error("Missing reviewed Bermuda 2026 policy cohort");

export const THAILAND_2026_VISITOR_POLICIES = REVIEWED_VISA_EVIDENCE.policies
  .filter(({ id }) => id.startsWith("pass419-thailand-"));
if (THAILAND_2026_VISITOR_POLICIES.length !== 7) throw new Error("Missing reviewed Thailand September 2026 policy cohort");

export const RWANDA_VOA_ORDINARY_PASSPORT_CODES = REVIEWED_VISA_EVIDENCE.policies
  .find(({ id }) => id === "rwanda-universal-ordinary-passport-visa-on-arrival")
  ?.passportCodes ?? [];

export const ECUADOR_EVISA_ORDINARY_PASSPORT_CODES = REVIEWED_VISA_EVIDENCE.policies
  .find(({ id }) => id === "ecuador-named-transitory-visitor-evisa-nationalities")
  ?.passportCodes ?? [];

export const MALDIVES_VOA_ORDINARY_PASSPORT_CODES = REVIEWED_VISA_EVIDENCE.policies
  .find(({ id }) => id === "maldives-universal-foreign-ordinary-passport-tourist-visa-on-arrival")
  ?.passportCodes ?? [];

export const SEYCHELLES_ETA_ORDINARY_PASSPORT_CODES = REVIEWED_VISA_EVIDENCE.policies
  .find(({ id }) => id === "seychelles-all-foreign-ordinary-visitors-mandatory-eta")
  ?.passportCodes ?? [];

export const SAMOA_VOA_ORDINARY_PASSPORT_CODES = REVIEWED_VISA_EVIDENCE.policies
  .find(({ id }) => id === "samoa-universal-foreign-visitor-permit-on-arrival")
  ?.passportCodes ?? [];

export const TRINIDAD_AND_TOBAGO_EVISA_ORDINARY_PASSPORT_CODES = REVIEWED_VISA_EVIDENCE.policies
  .find(({ id }) => id === "tt-explicit-ordinary-passport-evisa-cohort")
  ?.passportCodes ?? [];

export const PALAU_PRECLEARANCE_ETA_ORDINARY_PASSPORT_CODES = REVIEWED_VISA_EVIDENCE.policies
  .find(({ id }) => id === "palau-flagged-country-preclearance-before-visa-on-arrival")
  ?.passportCodes ?? [];

export const VANUATU_VOA_ORDINARY_PASSPORT_CODES = REVIEWED_VISA_EVIDENCE.policies
  .find(({ id }) => id === "vanuatu-listed-exempt-ordinary-passports-tourist-visa-on-arrival")
  ?.passportCodes ?? [];

export const MOZAMBIQUE_EVISA_ORDINARY_PASSPORT_CODES = REVIEWED_VISA_EVIDENCE.policies
  .find(({ id }) => id === "mozambique-current-evisa-ordinary-passports")
  ?.passportCodes ?? [];

export const NIUE_ADVANCE_VISITOR_VISA_ORDINARY_PASSPORT_CODES = REVIEWED_VISA_EVIDENCE.policies
  .find(({ id }) => id === "niue-current-other-foreign-visitors-advance-visa")
  ?.passportCodes ?? [];

export const COOK_ISLANDS_VISITOR_PERMIT_ON_ARRIVAL_PASSPORT_CODES = REVIEWED_VISA_EVIDENCE.policies
  .find(({ id }) => id === "ck-universal-foreign-short-visitor-permit-on-arrival")
  ?.passportCodes ?? [];

export const ANGOLA_TOURIST_VISA_EXEMPT_CODES = [
  "SZ", "MA", "LS", "GQ", "MU", "SC", "CV", "BW", "MG", "MW", "RW", "ZW", "DZ", "TZ",
  "AE", "IL", "QA", "JP", "SA", "KR", "IN", "ID", "SG", "TL", "CN",
  "CH", "VA", "CZ", "RU", "LU", "HU", "NL", "MC", "BE", "DK", "SE", "ES", "GB", "NO",
  "AT", "BG", "HR", "SK", "EE", "FI", "FR", "GR", "IE", "LV", "LT", "MT", "PL", "RO",
  "TR", "CY", "SI", "DE", "IT", "PT", "IS",
  "US", "MX", "AR", "CA", "CL", "PA", "BR", "UY",
  "AU", "FJ", "MH", "SB", "FM", "NR", "NZ", "PW", "PG", "WS", "TO", "TV", "VU", "NU",
  "AG", "BS", "BB", "BZ", "GD", "GY", "HT", "CK", "JM", "KI", "DO", "LC", "KN", "VC", "SR", "TT",
] as const;

const EU_PASSPORT_CODES = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
] as const;

const EU_AGREEMENT_PASSPORT_CODES = EU_PASSPORT_CODES.filter((code) => code !== "IE");

const EU_AGREEMENT_DESTINATION_CODES = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
] as const;

export const KENYA_EAC_ETA_EXEMPT_CODES = ["BI", "CD", "RW", "SS", "TZ", "UG"] as const;

export const KENYA_90_DAY_ETA_EXEMPT_CODES = [
  "BB", "BZ", "BW", "BN", "CY", "DM", "ER", "SZ", "ET", "FJ", "GM", "GH", "GD", "GY",
  "JM", "KI", "LS", "MY", "MV", "MW", "MU", "MZ", "NA", "NR", "PG", "KM", "WS", "SM",
  "SL", "SG", "SB", "ZA", "LC", "VC", "BS", "TO", "TT", "CG", "TV", "VU", "ZM", "ZW",
] as const;

export const KENYA_60_DAY_ETA_EXEMPT_CODES = [
  "DZ", "AO", "BJ", "BF", "CV", "CM", "CF", "TD", "CI", "DJ", "EG", "GQ", "GA", "GN",
  "GW", "LR", "MG", "ML", "MR", "MA", "NE", "NG", "ST", "SN", "SC", "SD", "TG", "TN",
] as const;

const KENYA_NON_NATIONAL_ETA_EXEMPT_CODES = [
  ...KENYA_EAC_ETA_EXEMPT_CODES,
  ...KENYA_90_DAY_ETA_EXEMPT_CODES,
  ...KENYA_60_DAY_ETA_EXEMPT_CODES,
  "KN",
] as const;

export const EU_SCHENGEN_VISA_POLICY_DESTINATION_CODES = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IT",
  "LV", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "CH",
  "IS", "LI",
] as const;

export const HKSAR_EU_SCHENGEN_VISA_FREE_DESTINATION_CODES = EU_SCHENGEN_VISA_POLICY_DESTINATION_CODES;

export const EU_SCHENGEN_ANNEX_I_ORDINARY_PASSPORT_CODES = [
  "RU", "QA", "TR", "ZA", "BZ", "KW", "MV", "EC", "SA", "BH", "GY", "FJ", "VU", "OM",
  "JM", "PG", "CN", "BW", "BY", "BO", "KZ", "TH", "SR", "NA", "DO", "LS", "SZ", "MA",
  "ID", "KE", "MW", "RW", "TZ", "GM", "AZ", "GH", "PH", "TN", "BJ", "UG", "AM", "CV",
  "MN", "ZM", "SL", "ZW", "MZ", "KG", "ST", "UZ", "BF", "CU", "TG", "CI", "GA", "IN",
  "MG", "SN", "DZ", "MR", "GQ", "NE", "GN", "ML", "TJ", "TD", "KM", "GW", "AO", "EG",
  "JO", "LR", "BI", "CM", "CF", "HT", "VN", "BT", "KH", "CG", "DJ", "LA", "CD", "NG",
  "TM", "MM", "ET", "LB", "SS", "SD", "LY", "LK", "ER", "IR", "PS", "BD", "KP", "NP",
  "SO", "YE", "PK", "IQ", "SY", "AF",
] as const;

export const EU_SCHENGEN_ANNEX_II_UNCONDITIONAL_CODES = [
  "AD", "AG", "AR", "AU", "BB", "BN", "BR", "BS", "CA", "CL", "CO", "CR", "GT", "HN",
  "IL", "JP", "KN", "KR", "MC", "MU", "MX", "MY", "NI", "NZ", "PA", "PY", "SB", "SC",
  "SG", "SM", "SV", "TT", "US", "UY", "VA", "VE", "WS",
] as const;

export const EU_SCHENGEN_ANNEX_II_BIOMETRIC_CODES = ["MK", "AL", "BA", "MD", "ME", "UA"] as const;

export const EU_EEA_SWISS_FREE_MOVEMENT_DESTINATION_CODES = [
  ...EU_AGREEMENT_DESTINATION_CODES,
  "IS", "LI", "NO", "CH",
] as const;

export const EU_EEA_SWISS_FREE_MOVEMENT_PASSPORT_CODES = [
  ...EU_PASSPORT_CODES,
  "IS", "LI", "NO", "CH",
] as const;

export const AUSTRALIA_ETA_CODES = [
  "AD", "AT", "BE", "BN", "CA", "DK", "FI", "FR", "DE", "GR", "HK", "IS", "IE", "IT",
  "JP", "LI", "LU", "MY", "MT", "MC", "NO", "PT", "SM", "SG", "KR", "ES", "SE", "CH",
  "TW", "NL", "GB", "US", "VA",
] as const;

export const AUSTRALIA_EVISITOR_ONLY_CODES = [
  "BG", "HR", "CY", "CZ", "EE", "HU", "LV", "LT", "PL", "RO", "SK", "SI",
] as const;

export const AUSTRALIA_VISITOR_VISA_REQUIRED_CODES = [
  "AE", "CL", "AR", "BR", "IL", "BB", "BS", "KN", "VC", "MX", "UY", "SC", "AG",
  "MU", "CR", "GD", "PA", "PY", "DM", "TT", "MO", "LC", "UA", "PE", "RS", "SB",
  "GT", "SV", "CO", "HN", "MH", "WS", "ME", "MK", "TO", "NI", "TV", "AL", "BA",
  "GE", "KI", "FM", "MD", "PW", "VE", "RU", "QA", "TR", "ZA", "BZ", "KW", "MV",
  "TL", "EC", "SA", "BH", "GY", "FJ", "VU", "OM", "JM", "NR", "PG", "CN", "XK",
  "BW", "BY", "BO", "KZ", "TH", "SR", "NA", "DO", "LS", "SZ", "MA", "ID", "KE",
  "MW", "RW", "TZ", "GM", "AZ", "GH", "PH", "TN", "BJ", "UG", "AM", "CV", "MN",
  "ZM", "SL", "ZW", "MZ", "KG", "ST", "UZ", "BF", "CU", "TG", "CI", "GA", "IN",
  "MG", "SN", "DZ", "MR", "GQ", "NE", "GN", "ML", "TJ", "TD", "KM", "GW", "AO",
  "EG", "JO", "LR", "BI", "CM", "CF", "HT", "VN", "BT", "KH", "CG", "DJ", "LA",
  "CD", "NG", "TM", "MM", "ET", "LB", "SS", "SD", "LY", "LK", "ER", "IR", "PS",
  "BD", "KP", "NP", "SO", "YE", "PK", "IQ", "SY", "AF",
] as const;

export const JAPAN_ORDINARY_90_DAY_VISA_EXEMPT_CODES = [
  "KR", "SG", "CA", "US", "AR", "BS", "CL", "CR", "DO", "SV", "GT", "HN", "MX", "SR",
  "AU", "NZ", "IL", "MU", "TN", "AD", "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE",
  "FI", "FR", "DE", "GR", "HU", "IS", "IE", "IT", "LV", "LI", "LT", "LU", "MT", "MC",
  "NL", "MK", "NO", "PL", "PT", "RO", "SM", "SK", "SI", "ES", "SE", "CH", "GB",
] as const;

export const JAPAN_EPASSPORT_VISA_EXEMPT_CODES = ["BR", "ME", "PA", "PY", "PE", "RS", "AE"] as const;

export const JAPAN_MRP_VISA_EXEMPT_CODES = ["BB", "LS", "TR"] as const;

export const JAPAN_VISA_REQUIRED_CODES = [
  "AF", "AG", "AL", "AM", "AO", "AZ", "BA", "BD", "BF", "BH", "BI", "BJ", "BO", "BT",
  "BW", "BY", "BZ", "CD", "CF", "CG", "CI", "CM", "CN", "CO", "CU", "CV", "DJ", "DM",
  "DZ", "EC", "EG", "ER", "ET", "FJ", "FM", "GA", "GD", "GE", "GH", "GM", "GN", "GQ",
  "GW", "GY", "HT", "IN", "IQ", "IR", "JM", "JO", "KE", "KG", "KH", "KI", "KM", "KN",
  "KP", "KW", "KZ", "LA", "LB", "LC", "LK", "LR", "LY", "MA", "MD", "MG", "MH", "ML",
  "MM", "MN", "MR", "MV", "MW", "MZ", "NA", "NE", "NG", "NI", "NP", "NR", "OM", "PG",
  "PH", "PK", "PS", "PW", "RU", "RW", "SA", "SB", "SC", "SD", "SL", "SN", "SO", "SS",
  "ST", "SY", "SZ", "TD", "TG", "TJ", "TL", "TM", "TO", "TT", "TV", "TZ", "UA", "UG",
  "UZ", "VA", "VC", "VE", "VN", "VU", "WS", "XK", "YE", "ZA", "ZM", "ZW",
] as const;

export const NEW_ZEALAND_STANDARD_NZETA_CODES = [
  "AD", "AR", "AT", "BH", "BE", "BR", "BN", "BG", "CA", "CL", "HR", "CY", "CZ", "DK",
  "FI", "FR", "DE", "HU", "IS", "IE", "IL", "IT", "JP", "KR", "KW", "LI", "LU", "MY",
  "MT", "MU", "MX", "MC", "NL", "NO", "OM", "PL", "QA", "RO", "SM", "SA", "SC", "SG",
  "SK", "SI", "ES", "SE", "CH", "AE", "US", "UY", "VA",
] as const;

export const NEW_ZEALAND_CONDITIONED_NZETA_CODES = ["EE", "GR", "HK", "LV", "LT", "MO", "PT", "TW", "GB"] as const;

export const NEW_ZEALAND_VISITOR_VISA_REQUIRED_CODES = [
  "AF", "AG", "AL", "AM", "AO", "AZ", "BA", "BB", "BD", "BF", "BI", "BJ", "BO", "BS",
  "BT", "BW", "BY", "BZ", "CD", "CF", "CG", "CI", "CM", "CN", "CO", "CR", "CU", "CV",
  "DJ", "DM", "DO", "DZ", "EC", "EG", "ER", "ET", "FJ", "FM", "GA", "GD", "GE", "GH",
  "GM", "GN", "GQ", "GT", "GW", "GY", "HN", "HT", "ID", "IN", "IQ", "IR", "JM", "JO",
  "KE", "KG", "KH", "KI", "KM", "KN", "KP", "KZ", "LA", "LB", "LC", "LK", "LR", "LS",
  "LY", "MA", "MD", "ME", "MG", "MH", "MK", "ML", "MM", "MN", "MR", "MV", "MW", "MZ",
  "NA", "NE", "NG", "NI", "NP", "NR", "PA", "PE", "PG", "PH", "PK", "PS", "PW", "PY",
  "RS", "RU", "RW", "SB", "SD", "SL", "SN", "SO", "SR", "SS", "ST", "SV", "SY", "SZ",
  "TD", "TG", "TH", "TJ", "TL", "TM", "TN", "TO", "TR", "TT", "TV", "TZ", "UA", "UG", "UZ",
  "VC", "VE", "VN", "VU", "WS", "XK", "YE", "ZA", "ZM", "ZW",
] as const;

export const NEW_ZEALAND_AUSTRALIA_CONDITIONAL_NZETA_CODES = [
  "CN", "FM", "FJ", "KI", "NR", "PW", "PG", "MH", "WS", "SB", "TO", "TV", "VU",
] as const;

export const SINGAPORE_EVISA_CODES = [
  "AF", "DZ", "AM", "AZ", "BD", "BY", "KP", "EG", "GE", "IN", "IR", "IQ", "JO", "KZ",
  "XK", "KG", "LB", "LY", "ML", "MD", "MA", "NG", "PK", "RU", "SO", "SS", "SD", "SY",
  "TJ", "TN", "TM", "UA", "UZ", "YE", "PS",
] as const;

export const SINGAPORE_VISA_FREE_COMPLEMENT_CODES = [
  "AD", "AG", "AL", "AO", "AR", "AT", "BA", "BB", "BE", "BF", "BG", "BH", "BI", "BJ",
  "BN", "BO", "BR", "BS", "BT", "BW", "BZ", "CA", "CD", "CF", "CG", "CI", "CL", "CM",
  "CO", "CR", "CU", "CV", "CY", "CZ", "DE", "DJ", "DK", "DM", "DO", "EC", "EE", "ER",
  "ES", "ET", "FI", "FJ", "FM", "FR", "GA", "GB", "GD", "GH", "GM", "GN", "GQ", "GR",
  "GT", "GW", "GY", "HN", "HR", "HT", "HU", "ID", "IE", "IL", "IS", "IT", "JM", "JP",
  "KE", "KH", "KI", "KM", "KN", "KW", "LA", "LC", "LI", "LK", "LR", "LS", "LT", "LU",
  "LV", "MC", "ME", "MG", "MH", "MK", "MM", "MN", "MR", "MT", "MU", "MV", "MW", "MX",
  "MY", "MZ", "NA", "NE", "NI", "NL", "NO", "NP", "NR", "OM", "PA", "PE", "PG", "PH",
  "PL", "PT", "PW", "PY", "QA", "RO", "RS", "RW", "SA", "SB", "SC", "SE", "SI", "SK",
  "SL", "SM", "SN", "SR", "ST", "SV", "SZ", "TD", "TG", "TH", "TL", "TO", "TR", "TT",
  "TV", "TZ", "UG", "UY", "VA", "VC", "VE", "VN", "VU", "WS", "ZA", "ZM", "ZW",
] as const;

export const TAIWAN_90_DAY_VISA_EXEMPT_CODES = [
  "AL", "AD", "AU", "AT", "BE", "BG", "CA", "CL", "HR", "CY", "CZ", "DK", "EE", "SZ",
  "FI", "FR", "DE", "GR", "GT", "VA", "HU", "IS", "IE", "IL", "IT", "JP", "XK", "KR",
  "LV", "LI", "LT", "LU", "MT", "MH", "MC", "NL", "NZ", "MK", "NO", "PW", "PY", "PL",
  "PT", "RO", "SM", "SK", "SI", "ES", "SE", "CH", "TV", "GB", "US", "HN",
] as const;

export const TAIWAN_30_DAY_VISA_EXEMPT_CODES = ["BZ", "MY", "KN", "LC", "VC", "SG", "DO"] as const;

export const TAIWAN_TRIAL_14_DAY_VISA_EXEMPT_CODES = ["TH", "BN", "PH"] as const;

export const TAIWAN_EVISA_CODES = [
  "AM", "BH", "BA", "CO", "DM", "EC", "HT", "KZ", "KW", "MU", "ME", "PA", "PE",
  "QA", "RU", "SA", "TR", "AE", "UZ",
] as const;

export const TAIWAN_VISITOR_VISA_REQUIRED_CODES = [
  "AR", "BR", "BB", "BS", "MX", "UY", "SC", "AG", "CR", "GD", "TT", "UA", "RS", "SB",
  "SV", "WS", "TO", "NI", "GE", "KI", "FM", "MD", "VE", "ZA", "MV", "TL", "GY", "FJ",
  "VU", "JM", "NR", "PG", "BW", "BY", "BO", "SR", "NA", "LS", "MA", "ID", "KE", "MW",
  "RW", "TZ", "GM", "AZ", "GH", "TN", "BJ", "UG", "CV", "MN", "ZM", "SL", "ZW", "MZ",
  "KG", "ST", "BF", "CU", "TG", "CI", "GA", "IN", "MG", "SN", "DZ", "MR", "GQ", "NE",
  "GN", "ML", "TJ", "TD", "KM", "GW", "AO", "EG", "JO", "LR", "BI", "CM", "CF", "VN",
  "BT", "KH", "CG", "DJ", "LA", "CD", "NG", "TM", "MM", "ET", "LB", "SD", "SS", "LY",
  "LK", "ER", "IR", "BD", "KP", "NP", "SO", "YE", "PK", "IQ", "SY", "AF",
] as const;

const SINGAPORE_COMMON_VISITOR_CONDITIONS = [
  "Admission and the Visit Pass duration are determined by Singapore immigration officers at entry.",
  "Each traveller needs an individual travel document, normally with at least six months' remaining validity.",
  "The free SG Arrival Card is an arrival declaration, not a visa or ETA, and is normally submitted within three days before arrival.",
] as const;

export const IRELAND_EU_FREE_MOVEMENT_CODES = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IT",
  "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
] as const;

export const IRELAND_EEA_SWISS_FREE_MOVEMENT_CODES = ["IS", "LI", "NO", "CH"] as const;

export const IRELAND_ORDINARY_VISA_FREE_CODES = [
  "AG", "AR", "AU", "BS", "BB", "BZ", "BR", "BN", "CA", "CL", "CR", "SV", "FJ", "GD",
  "GT", "GY", "HK", "IL", "JP", "KI", "MO", "MY", "MV", "MX", "NZ", "PA", "PY", "WS",
  "SC", "SG", "SB", "KR", "VC", "TW", "TO", "TV", "UA", "AE", "US", "UY", "MC", "SM",
  "VA", "AD",
] as const;

export const IRELAND_ORDINARY_VISA_REQUIRED_CODES = [
  "AF", "AL", "DZ", "AO", "AM", "AZ", "BH", "BD", "BY", "BJ", "BT", "BO", "BA", "BW",
  "BF", "BI", "KH", "CM", "CV", "CF", "TD", "CN", "CO", "KM", "CG", "CD", "CI", "CU",
  "DJ", "DM", "DO", "EC", "EG", "GQ", "ER", "ET", "GA", "GM", "GE", "GH", "GN", "GW",
  "HT", "HN", "IN", "ID", "IR", "IQ", "JM", "JO", "KZ", "KE", "XK", "KW", "KG", "LA",
  "LB", "LS", "LR", "LY", "MK", "MG", "MW", "ML", "MH", "MR", "MU", "FM", "MD", "MN",
  "ME", "MA", "MZ", "MM", "NA", "NR", "NP", "NI", "NE", "NG", "KP", "OM", "PK", "PW",
  "PG", "PE", "PH", "QA", "RU", "RW", "ST", "SA", "SN", "RS", "SL", "SO", "ZA", "SS",
  "LK", "KN", "LC", "SD", "SR", "SZ", "SY", "TJ", "TZ", "TH", "TL", "TG", "TT", "TN",
  "TR", "TM", "UG", "UZ", "VU", "VE", "VN", "YE", "ZM", "ZW", "PS",
] as const;

export const UNITED_KINGDOM_EARLY_ETA_CODES = ["QA", "BH", "KW", "OM", "AE", "SA"] as const;

export const UNITED_KINGDOM_JANUARY_2025_ETA_CODES = [
  "AG", "AR", "AU", "BB", "BZ", "BR", "BN", "CA", "CL", "CR", "GD", "GT", "GY", "HK",
  "IL", "JP", "KI", "MO", "MY", "MV", "MH", "MU", "MX", "FM", "NZ", "PW", "PA", "PG",
  "PY", "PE", "KN", "VC", "WS", "SC", "SG", "SB", "KR", "TW", "BS", "TO", "TV", "US",
  "UY",
] as const;

export const UNITED_KINGDOM_APRIL_2025_ETA_CODES = [
  "AD", "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IS", "IT", "LV", "LI", "LT", "LU", "MT", "MC", "NL", "NO", "PL", "PT", "RO", "SM",
  "SK", "SI", "ES", "SE", "CH", "VA",
] as const;

export const UNITED_KINGDOM_VISITOR_VISA_CODES = [
  "AF", "AL", "DZ", "AO", "AM", "AZ", "BD", "BY", "BJ", "BT", "BO", "BA", "BW", "BF",
  "BI", "KH", "CM", "CV", "CF", "TD", "CN", "CO", "KM", "CG", "CI", "CU", "CD", "DJ",
  "DM", "DO", "EC", "EG", "GQ", "ER", "SZ", "ET", "FJ", "GA", "GM", "GE", "GH", "GN",
  "GW", "HT", "HN", "IN", "ID", "IR", "IQ", "JM", "JO", "KZ", "KE", "KP", "XK", "KG",
  "LA", "LB", "LS", "LR", "LY", "MG", "MW", "ML", "MR", "MD", "MN", "ME", "MA", "MZ",
  "MM", "NA", "NR", "NP", "NI", "NE", "NG", "MK", "PK", "PS", "PH", "RU", "RW", "ST",
  "SN", "RS", "SL", "SO", "ZA", "SS", "LK", "LC", "SD", "SR", "SY", "TJ", "TZ", "TH",
  "TL", "TG", "TT", "TN", "TR", "TM", "UG", "UA", "UZ", "VU", "VE", "VN", "YE", "ZM",
  "ZW", "SV",
] as const;

export const CANADA_ETA_ORDINARY_PASSPORT_CODES = [
  "SG", "JP", "KR", "AE", "SE", "BE", "DK", "FI", "FR", "DE", "IE", "IT", "LU", "NL",
  "NO", "ES", "AT", "GR", "MT", "PT", "CH", "HU", "PL", "AU", "CZ", "LV", "NZ", "SK",
  "SI", "HR", "EE", "LI", "LT", "IS", "BG", "MC", "CY", "CL", "AD", "SM", "BB", "BN",
  "BS", "SB", "WS", "QA", "PG",
] as const;

export const CANADA_DOCUMENT_CONSTRAINED_ETA_CODES = ["GB", "HK", "IL", "RO", "TW", "VA"] as const;

export const CANADA_VISITOR_VISA_REQUIRED_CODES = [
  "MU", "GD", "PY", "DM", "MO", "UA", "PE", "RS", "GT", "SV", "CO", "HN", "MH", "ME",
  "MK", "TO", "NI", "TV", "AL", "BA", "GE", "KI", "FM", "MD", "PW", "VE", "RU", "TR",
  "ZA", "BZ", "KW", "MV", "TL", "EC", "SA", "BH", "GY", "FJ", "VU", "OM", "JM", "NR",
  "CN", "XK", "BW", "BY", "BO", "KZ", "SR", "NA", "DO", "LS", "SZ", "KE", "MW", "RW",
  "TZ", "GM", "AZ", "GH", "TN", "BJ", "UG", "AM", "CV", "MN", "ZM", "SL", "ZW", "MZ",
  "KG", "ST", "UZ", "BF", "CU", "TG", "CI", "GA", "IN", "MG", "SN", "DZ", "MR", "GQ",
  "NE", "GN", "ML", "TJ", "TD", "KM", "GW", "AO", "EG", "JO", "LR", "BI", "CM", "CF",
  "HT", "VN", "BT", "KH", "CG", "DJ", "LA", "CD", "NG", "TM", "MM", "ET", "LB", "SS",
  "SD", "LY", "LK", "ER", "IR", "PS", "BD", "KP", "NP", "SO", "YE", "PK", "IQ", "SY",
  "AF",
] as const;

export const CANADA_CONDITIONAL_ETA_CODES = [
  "AG", "AR", "BR", "CR", "ID", "MY", "MX", "MA", "PA", "PH", "KN", "LC", "VC", "SC",
  "TH", "TT", "UY",
] as const;

export const UNITED_STATES_VWP_CODES = [
  "AD", "AU", "AT", "BE", "BN", "CL", "HR", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IS", "IE", "IL", "IT", "JP", "LV", "LI", "LT", "LU", "MT", "MC", "NL", "NZ",
  "NO", "PL", "PT", "QA", "SM", "SG", "SK", "SI", "KR", "ES", "SE", "CH", "TW", "GB",
] as const;

export const UNITED_STATES_VISITOR_VISA_REQUIRED_GENERAL_CODES = [
  "AE", "AF", "AG", "AL", "AM", "AO", "AR", "AZ", "BA", "BB", "BD", "BF", "BG",
  "BH", "BI", "BJ", "BO", "BR", "BT", "BW", "BY", "BZ", "CD", "CF", "CG", "CI",
  "CM", "CO", "CR", "CU", "CV", "CY", "DJ", "DM", "DO", "DZ", "EC", "EG", "ER",
  "ET", "FJ", "GA", "GD", "GE", "GH", "GM", "GN", "GQ", "GT", "GW", "GY", "HK",
  "HN", "HT", "ID", "IN", "IQ", "IR", "JM", "JO", "KE", "KG", "KH", "KI", "KM",
  "KN", "KP", "KW", "KZ", "LA", "LB", "LC", "LK", "LR", "LS", "LY", "MA", "MD",
  "ME", "MG", "MK", "ML", "MM", "MN", "MO", "MR", "MU", "MV", "MW", "MY", "MZ",
  "NA", "NE", "NG", "NI", "NP", "NR", "OM", "PA", "PE", "PG", "PH", "PK", "PS",
  "PY", "RO", "RS", "RU", "RW", "SA", "SB", "SC", "SD", "SL", "SN", "SO", "SR",
  "SS", "ST", "SV", "SY", "SZ", "TD", "TG", "TH", "TJ", "TL", "TM", "TN", "TO",
  "TR", "TT", "TV", "TZ", "UA", "UG", "UY", "UZ", "VA", "VC", "VE", "VN", "VU",
  "WS", "XK", "YE", "ZA", "ZM", "ZW",
] as const;

export const UNITED_STATES_PP10998_VISITOR_RESTRICTION_CODES = [
  "AF", "MM", "BF", "TD", "CG", "GQ", "ER", "HT", "IR", "LA", "LY", "ML", "NE",
  "SL", "SO", "SS", "SD", "SY", "YE", "PS", "AO", "AG", "BJ", "BI", "CI", "CU",
  "DM", "GA", "GM", "MW", "MR", "NG", "SN", "TZ", "TG", "TO", "VE", "ZM", "ZW",
] as const;

const UNITED_STATES_PP10998_VISITOR_RESTRICTION_CODE_SET = new Set<string>(
  UNITED_STATES_PP10998_VISITOR_RESTRICTION_CODES,
);

const UNITED_STATES_CURRENT_VISITOR_VISA_REQUIRED_GENERAL_CODES =
  UNITED_STATES_VISITOR_VISA_REQUIRED_GENERAL_CODES.filter(
    (code) => !UNITED_STATES_PP10998_VISITOR_RESTRICTION_CODE_SET.has(code),
  );

const UNITED_STATES_VISITOR_VISA_APPLICATION: VisaApplicationGuide = {
  url: "https://ceac.state.gov/genniv/",
  label: "Start the official DS-160 visitor-visa application",
  steps: [
    "Complete the DS-160 online application and retain its confirmation page.",
    "Follow the relevant U.S. embassy or consulate instructions, pay the required fee, and schedule an interview when required.",
    "Provide the passport and evidence requested to establish the trip purpose, funds, and intention to depart.",
  ],
};

export const SOUTH_KOREA_TEMPORARY_KETA_EXEMPT_90_DAY_CODES = [
  "AU", "AT", "HK", "MO", "DK", "FI", "FR", "DE", "IT", "JP", "NO", "PL", "SG",
  "ES", "SE", "TW", "GB", "US",
] as const;

export const SOUTH_KOREA_TEMPORARY_KETA_EXEMPT_THREE_MONTH_CODES = ["BE", "LI", "NL", "NZ", "CH"] as const;

export const SOUTH_KOREA_KETA_30_DAY_CODES = [
  "AL", "AD", "BH", "BA", "BN", "CY", "SZ", "FJ", "GY", "VA", "HN", "KI", "MH",
  "MU", "FM", "MC", "ME", "NR", "OM", "PW", "PY", "WS", "SA", "SC", "SB", "ZA",
  "TO", "TN", "TV",
] as const;

export const SOUTH_KOREA_KETA_90_DAY_CODES = [
  "AG", "AR", "BS", "BB", "BW", "BR", "BG", "CL", "CO", "DM", "CR", "HR", "CZ",
  "DO", "EC", "SV", "EE", "GD", "GT", "HT", "HU", "IS", "IE", "IL", "JM", "KW",
  "LV", "LT", "MT", "MA", "NI", "PA", "PE", "QA", "RS", "RO", "SK", "SI", "KN",
  "LC", "VC", "TH", "TT", "TR", "AE", "UY", "VE",
] as const;

export const SOUTH_KOREA_KETA_THREE_MONTH_CODES = ["GR", "LU", "MY", "MX", "SR"] as const;

export const ISRAEL_ETA_IL_ORDINARY_PASSPORT_CODES = [
  "SG", "JP", "KR", "AE", "SE", "BE", "DK", "FI", "FR", "DE", "IE", "IT", "LU",
  "NL", "NO", "ES", "AT", "GR", "MT", "PT", "CH", "HU", "PL", "GB", "AU", "CA",
  "CZ", "LV", "NZ", "SK", "SI", "HR", "EE", "LI", "LT", "IS", "US", "BG", "RO",
  "MC", "CY", "CL", "HK", "AD", "AR", "BR", "SM", "BB", "BS", "KN", "VC", "MX",
  "UY", "MU", "CR", "GD", "PA", "PY", "DM", "TT", "MO", "LC", "UA", "PE", "RS",
  "TW", "SB", "GT", "SV", "HN", "MH", "WS", "ME", "MK", "TO", "TV", "AL", "GE",
  "FM", "PW", "RU", "ZA", "BZ", "EC", "FJ", "VU", "JM", "NR", "PG", "XK", "BW",
  "BY", "SR", "DO", "LS", "SZ", "MW", "PH", "MN", "HT",
] as const;

export const ISRAEL_VISITOR_VISA_REQUIRED_ORDINARY_PASSPORT_CODES = [
  "MY", "BN", "SC", "AG", "VA", "CO", "NI", "BA", "KI", "MD", "VE", "QA", "TR",
  "KW", "MV", "TL", "SA", "BH", "GY", "OM", "CN", "BO", "KZ", "TH", "NA", "MA",
  "ID", "KE", "RW", "TZ", "GM", "AZ", "GH", "TN", "BJ", "UG", "AM", "CV", "ZM",
  "SL", "ZW", "MZ", "KG", "ST", "UZ", "BF", "CU", "TG", "CI", "GA", "IN", "MG",
  "SN", "DZ", "MR", "GQ", "NE", "GN", "ML", "TJ", "TD", "KM", "GW", "AO", "EG",
  "JO", "LR", "BI", "CM", "CF", "VN", "BT", "KH", "CG", "DJ", "LA", "CD", "NG",
  "TM", "MM", "ET", "LB", "SS", "SD", "LY", "LK", "ER", "IR", "BD", "KP", "NP",
  "SO", "YE", "PK", "IQ", "SY", "AF",
] as const;

const SOUTH_KOREA_KETA_COMMON_CONDITIONS = [
  "The route is for visa-free short entry for tourism, family visits, events, meetings, or non-remunerated business.",
  "K-ETA is not a visa, and approval does not guarantee admission; immigration makes the final entry decision.",
  "The nationality code does not flatten diplomatic, official, residence-card, crew, transit, ABTC, British-document, or other special cases.",
  "Korea's e-Visa facility is limited to specified statuses and does not establish a general tourist eVisa for these passports.",
] as const;

const SOUTH_KOREA_KETA_APPLICATION: VisaApplicationGuide = {
  url: "https://www.k-eta.go.kr/portal/apply/index.do",
  label: "Apply on the official K-ETA service",
  processingTime: "The official guide says assessment typically takes 72 hours or less, but may take longer.",
  steps: [
    "Confirm that the passport is in the live K-ETA eligibility table and is not currently exempt.",
    "Apply before boarding with the passport, email address, identity photo, and payment method.",
    "Use the approved K-ETA with the same passport and update travel information when required.",
  ],
};

export const HONG_KONG_VISA_FREE_CODES = [
  "SG", "JP", "KR", "AE", "SE", "BE", "DK", "FI", "FR", "DE", "IE", "IT", "LU", "NL", "NO", "ES",
  "AT", "GR", "MT", "PT", "CH", "HU", "PL", "GB", "AU", "CA", "CZ", "LV", "MY", "NZ", "SK", "SI",
  "HR", "EE", "LI", "LT", "IS", "US", "BG", "RO", "MC", "CY", "CL", "AD", "AR", "BR", "SM", "IL",
  "BB", "BN", "BS", "KN", "VC", "MX", "UY", "SC", "AG", "VA", "CR", "GD", "MU", "PA", "PY", "DM",
  "TT", "LC", "UA", "PE", "RS", "GT", "SV", "CO", "HN", "MH", "WS", "ME", "MK", "TO", "TV", "AL",
  "BA", "GE", "KI", "FM", "PW", "VE", "RU", "QA", "TR", "ZA", "BZ", "KW", "MV", "EC", "SA", "BH",
  "GY", "FJ", "VU", "OM", "JM", "NR", "PG", "BW", "BY", "BO", "KZ", "TH", "SR", "NA", "LS", "MA",
  "DO", "ID", "KE", "MW", "TZ", "TN", "BJ", "PH", "UG", "AM", "CV", "MN", "ZM", "ZW", "MZ", "ST",
  "BF", "GA", "MG", "DZ", "MR", "GQ", "NE", "GN", "ML", "TD", "KM", "EG", "JO", "HT", "BT", "DJ",
] as const;

export const HONG_KONG_VISA_REQUIRED_CODES = [
  "SB", "NI", "MD", "SZ", "RW", "GM", "AZ", "GH", "SL", "KG", "UZ", "CU", "TG", "CI", "SN", "TJ",
  "GW", "AO", "LR", "BI", "CM", "CF", "VN", "KH", "CG", "LA", "CD", "NG", "TM", "MM", "ET", "LB",
  "SS", "SD", "LY", "LK", "ER", "IR", "PS", "BD", "KP", "NP", "SO", "YE", "PK", "IQ", "SY", "AF",
] as const;

export const OFFICIAL_VISA_SOURCES: readonly OfficialVisaSource[] = [
  ...REVIEWED_VISA_EVIDENCE.sources,
  {
    id: "angola-decree-189-23",
    title: "Presidential Decree 189/23: tourist visa exemption",
    url: "https://governo.gov.ao/noticias/1046/governo/decreto-presidencial/angola-isenta-cidadaos-de-98-paises-de-vistos-de-turismo",
    publisher: "Government of Angola",
    jurisdiction: "Angola",
    kind: "law",
    language: "Portuguese",
    reviewedAt: "2026-08-20",
  },
  {
    id: "kenya-eta-2025-guidance",
    title: "Kenya ETA application and exemption guidance",
    url: "https://etakenya.go.ke/how-to-apply",
    publisher: "Kenya Directorate of Immigration Services",
    jurisdiction: "Kenya",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "kenya-gazette-ln-93-2025",
    title: "Kenya Citizenship and Immigration (Amendment) Rules, 2025",
    url: "https://new.kenyalaw.org/akn/ke/act/ln/2025/93",
    publisher: "National Council for Law Reporting",
    jurisdiction: "Kenya",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "kenya-eta-exempt-page",
    title: "Kenya and East African Partner State ETA exemptions",
    url: "https://etakenya.go.ke/apply/exempt",
    publisher: "Kenya Directorate of Immigration Services",
    jurisdiction: "Kenya",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "drc-evisa-faq",
    title: "DR Congo eVisa eligibility and process",
    url: "https://evisa.gouv.cd/helps/faqs",
    publisher: "Direction Générale de Migration, Democratic Republic of the Congo",
    jurisdiction: "Democratic Republic of the Congo",
    kind: "official-portal",
    language: "French",
    reviewedAt: "2026-08-20",
  },
  {
    id: "drc-evisa-portal",
    title: "Official DR Congo eVisa application portal",
    url: "https://evisa.gouv.cd/",
    publisher: "Direction Générale de Migration, Democratic Republic of the Congo",
    jurisdiction: "Democratic Republic of the Congo",
    kind: "official-portal",
    language: "French",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-brazil-waiver",
    title: "EU–Brazil short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=LEGISSUM%3A4384449",
    publisher: "Publications Office of the European Union",
    jurisdiction: "European Union and Brazil",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-visa-regulation-2018-1806",
    title: "Regulation (EU) 2018/1806",
    url: "https://eur-lex.europa.eu/legal-content/en/TXT/?uri=CELEX%3A32018R1806",
    publisher: "European Parliament and Council of the European Union",
    jurisdiction: "European Union",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-schengen-visa-policy",
    title: "European Commission visa policy and Schengen scope",
    url: "https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en",
    publisher: "European Commission, Directorate-General for Migration and Home Affairs",
    jurisdiction: "Schengen area",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-colombia-waiver-agreement",
    title: "EU–Colombia short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/eli/agree_internation/2015/2399/oj/eng/pdf",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and Colombia",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-colombia-provisional-application",
    title: "Council Decision (EU) 2015/2399",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A32015D2399",
    publisher: "Council of the European Union",
    jurisdiction: "European Union",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-colombia-entry-into-force-corrigendum",
    title: "EU–Colombia waiver entry-into-force corrigendum",
    url: "https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=CELEX%3A22017X0111%2801%29R%2801%29",
    publisher: "Council of the European Union",
    jurisdiction: "European Union and Colombia",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-peru-waiver-agreement",
    title: "EU–Peru short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22016A0324%2801%29",
    publisher: "Publications Office of the European Union",
    jurisdiction: "European Union and Peru",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-peru-provisional-application",
    title: "Council Decision (EU) 2016/437",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32016D0437",
    publisher: "Council of the European Union",
    jurisdiction: "European Union",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-ae-waiver-agreement",
    title: "EU–United Arab Emirates short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22015A0521%2801%29",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and United Arab Emirates",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-dm-waiver-agreement",
    title: "EU–Dominica short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22015A0703%2803%29",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and Dominica",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-fm-waiver-agreement",
    title: "EU–Micronesia short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22016A1025%2801%29",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and Micronesia",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-gd-waiver-agreement",
    title: "EU–Grenada short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22015A0703%2804%29",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and Grenada",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-gd-waiver-entry-into-force",
    title: "Entry into force of the EU–Grenada waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22019X0109%2803%29",
    publisher: "Council of the European Union",
    jurisdiction: "European Union",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-ki-waiver-agreement",
    title: "EU–Kiribati short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22016A0723%2801%29",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and Kiribati",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-lc-waiver-agreement",
    title: "EU–Saint Lucia short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22015A0703%2802%29",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and Saint Lucia",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-lc-waiver-entry-into-force",
    title: "Entry into force of the EU–Saint Lucia waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A22023X02212",
    publisher: "Council of the European Union",
    jurisdiction: "European Union",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-mh-waiver-agreement",
    title: "EU–Marshall Islands short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22016A0811%2801%29",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and Marshall Islands",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-pw-waiver-agreement",
    title: "EU–Palau short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22015A1218%2801%29",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and Palau",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-tl-waiver-agreement",
    title: "EU–Timor-Leste short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22015A0703%2801%29",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and Timor-Leste",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-tl-waiver-entry-into-force",
    title: "Entry into force of the EU–Timor-Leste waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A22022X0413%2801%29",
    publisher: "Council of the European Union",
    jurisdiction: "European Union",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-to-waiver-agreement",
    title: "EU–Tonga short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22015A1203%2801%29",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and Tonga",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-tv-waiver-agreement",
    title: "EU–Tuvalu short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22016A0806%2801%29",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and Tuvalu",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-tv-waiver-entry-into-force",
    title: "Entry into force of the EU–Tuvalu waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A22019X0109%2803%29",
    publisher: "Council of the European Union",
    jurisdiction: "European Union",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-vc-waiver-agreement",
    title: "EU–Saint Vincent and the Grenadines short-stay visa waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22015A0703%2805%29",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and Saint Vincent and the Grenadines",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-vc-waiver-entry-into-force",
    title: "Entry into force of the EU–Saint Vincent and the Grenadines waiver agreement",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22023X0420%2801%29",
    publisher: "Council of the European Union",
    jurisdiction: "European Union",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-2018-1806-current",
    title: "Consolidated Regulation (EU) 2018/1806",
    url: "https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=CELEX%3A02018R1806-20251230",
    publisher: "Publications Office of the European Union",
    jurisdiction: "European Union",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-2025-11-vanuatu",
    title: "Regulation (EU) 2025/11 as regards Vanuatu",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A32025R0011",
    publisher: "European Parliament and Council of the European Union",
    jurisdiction: "European Union",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-2026-496-georgia",
    title: "Regulation (EU) 2026/496 on Georgia's official passports",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ%3AL_202600496",
    publisher: "European Commission",
    jurisdiction: "European Union",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ec-schengen-area",
    title: "The Schengen area",
    url: "https://home-affairs.ec.europa.eu/policies/schengen/schengen-area_en",
    publisher: "European Commission, Directorate-General for Migration and Home Affairs",
    jurisdiction: "European Union",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-2004-38-free-movement",
    title: "Directive 2004/38/EC on free movement and residence",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32004L0038",
    publisher: "European Parliament and Council of the European Union",
    jurisdiction: "European Union",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "efta-eea-2004-38",
    title: "EEA-Lex factsheet for Directive 2004/38/EC",
    url: "https://www.efta.int/eea-lex/32004l0038",
    publisher: "European Free Trade Association",
    jurisdiction: "European Economic Area",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "eu-switzerland-free-movement",
    title: "EU–Switzerland agreement on the free movement of persons",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A22002A0430%2801%29",
    publisher: "Official Journal of the European Union",
    jurisdiction: "European Union and Switzerland",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "efta-vaduz-convention",
    title: "Convention establishing the European Free Trade Association",
    url: "https://www.efta.int/sites/default/files/uploads/2024-04/Vaduz_Convention_Agreement_Updated_1_November_2021.pdf",
    publisher: "European Free Trade Association",
    jurisdiction: "EFTA",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ch-sem-eu-efta-entry",
    title: "Entry without visa for EU and EFTA citizens",
    url: "https://www.sem.admin.ch/sem/en/home/themen/einreise/info-einreise/voraussetzungen-nach-staat/ohne-visum.html",
    publisher: "Swiss State Secretariat for Migration",
    jurisdiction: "Switzerland",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ch-sem-free-movement-overview",
    title: "Free movement of persons with the European Union",
    url: "https://www.sem.admin.ch/dam/sem/en/data/eu/fza/personenfreizuegigkeit/factsheets/fs-uebersicht-fza-e.pdf.download.pdf/fs-uebersicht-fza-e.pdf",
    publisher: "Swiss State Secretariat for Migration",
    jurisdiction: "Switzerland",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "home-affairs-entering-australia",
    title: "Can I go to Australia?",
    url: "https://immi.homeaffairs.gov.au/entering-and-leaving-australia/entering-australia/can-i-go-to-australia",
    publisher: "Australian Department of Home Affairs",
    jurisdiction: "Australia",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "home-affairs-new-zealand-citizens",
    title: "New Zealand citizens entering Australia",
    url: "https://immi.homeaffairs.gov.au/entering-and-leaving-australia/new-zealand-citizens",
    publisher: "Australian Department of Home Affairs",
    jurisdiction: "Australia",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "home-affairs-eta-601",
    title: "Electronic Travel Authority subclass 601",
    url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601",
    publisher: "Australian Department of Home Affairs",
    jurisdiction: "Australia",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "home-affairs-evisitor-651",
    title: "eVisitor subclass 651",
    url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/evisitor-651",
    publisher: "Australian Department of Home Affairs",
    jurisdiction: "Australia",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "home-affairs-visitor-600-tourist",
    title: "Visitor visa subclass 600 tourist stream",
    url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/visitor-600/tourist-stream-overseas",
    publisher: "Australian Department of Home Affairs",
    jurisdiction: "Australia",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "australia-migration-act-visa-essential",
    title: "Migration Act 1958: visa essential for travel",
    url: "https://www.legislation.gov.au/C1958A00062/latest/text",
    publisher: "Federal Register of Legislation",
    jurisdiction: "Australia",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "home-affairs-transit-771",
    title: "Transit visa subclass 771",
    url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/transit-771",
    publisher: "Australian Department of Home Affairs",
    jurisdiction: "Australia",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "home-affairs-new-zealand-family-461",
    title: "New Zealand citizens and their family",
    url: "https://immi.homeaffairs.gov.au/entering-and-leaving-australia/new-zealand-citizens/your-family",
    publisher: "Australian Department of Home Affairs",
    jurisdiction: "Australia",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mofa-japan-short-stay-exemptions",
    title: "Exemption of visa for short-term stays",
    url: "https://www.mofa.go.jp/j_info/visit/visa/short/novisa.html",
    publisher: "Ministry of Foreign Affairs of Japan",
    jurisdiction: "Japan",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mofa-japan-visa-general",
    title: "Japan visa requirements and procedures",
    url: "https://www.mofa.go.jp/j_info/visit/visa/index.html",
    publisher: "Ministry of Foreign Affairs of Japan",
    jurisdiction: "Japan",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mofa-japan-evisa-system",
    title: "The JAPAN eVISA system",
    url: "https://www.mofa.go.jp/j_info/visit/visa/visaonline.html",
    publisher: "Ministry of Foreign Affairs of Japan",
    jurisdiction: "Japan",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "japan-uk-embassy-visa-general",
    title: "Japan visa general information",
    url: "https://www.uk.emb-japan.go.jp/itpr_en/index_000025.html",
    publisher: "Embassy of Japan in the United Kingdom",
    jurisdiction: "Japan",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mofa-japan-visa-faq",
    title: "Japan visa frequently asked questions",
    url: "https://www.mofa.go.jp/j_info/visit/visa/faq.html",
    publisher: "Ministry of Foreign Affairs of Japan",
    jurisdiction: "Japan",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "nz-immigration-visa-waiver-countries",
    title: "New Zealand visa waiver countries and territories",
    url: "https://www.immigration.govt.nz/visit/what-you-need-to-visit-new-zealand/visa-waiver-countries-and-territories/",
    publisher: "Immigration New Zealand",
    jurisdiction: "New Zealand",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "nz-immigration-nzeta-guidance",
    title: "New Zealand Electronic Travel Authority",
    url: "https://www.immigration.govt.nz/visas/new-zealand-electronic-travel-authority-nzeta/",
    publisher: "Immigration New Zealand",
    jurisdiction: "New Zealand",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "nz-nzeta-request-portal",
    title: "Official NZeTA request service",
    url: "https://nzeta.immigration.govt.nz/",
    publisher: "Immigration New Zealand",
    jurisdiction: "New Zealand",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "nz-immigration-visa-waiver-visitor-visa",
    title: "New Zealand Visa Waiver Visitor Visa",
    url: "https://www.immigration.govt.nz/visas/visa-waiver-visitor-visa/",
    publisher: "Immigration New Zealand",
    jurisdiction: "New Zealand",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "nz-immigration-act-2009",
    title: "Immigration Act 2009",
    url: "https://legislation.govt.nz/act/public/2009/51/en/2026-02-27.pdf",
    publisher: "New Zealand Parliamentary Counsel Office",
    jurisdiction: "New Zealand",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "nz-immigration-visa-regulations-2010",
    title: "Immigration Visa, Entry Permission, and Related Matters Regulations 2010",
    url: "https://legislation.govt.nz/regulation/public/2010/0241/latest/096be8ed81fc720c.pdf",
    publisher: "New Zealand Parliamentary Counsel Office",
    jurisdiction: "New Zealand",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "keta-eligible-countries",
    title: "K-ETA eligible countries and applicants",
    url: "https://www.k-eta.go.kr/portal/guide/viewetaalification.do?locale=EN",
    publisher: "Korea Immigration Service, Ministry of Justice",
    jurisdiction: "Republic of Korea",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "keta-application-guide",
    title: "K-ETA application guide",
    url: "https://www.k-eta.go.kr/portal/guide/viewetaapplication.do?locale=EN",
    publisher: "Korea Immigration Service, Ministry of Justice",
    jurisdiction: "Republic of Korea",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "keta-temp-extension-2026",
    title: "Extension of the temporary K-ETA exemption",
    url: "https://www.k-eta.go.kr/portal/board/viewboarddetail.do?bbsSn=299707&locale=EN",
    publisher: "Korea Immigration Service, Ministry of Justice",
    jurisdiction: "Republic of Korea",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mofa-swiss-keta-temp-list",
    title: "Temporary K-ETA exemption list through 2026",
    url: "https://overseas.mofa.go.kr/ch-en/brd/m_23429/view.do?seq=22",
    publisher: "Embassy of the Republic of Korea to Switzerland",
    jurisdiction: "Republic of Korea",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "immigration-dual-national-korean-passport",
    title: "K-ETA guidance for dual nationals",
    url: "https://www.immigration.go.kr/bbs/moj_eng/49/437090/download.do",
    publisher: "Korea Immigration Service, Ministry of Justice",
    jurisdiction: "Republic of Korea",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "keta-evisa-limited-status",
    title: "Korea Visa Portal: what is e-Visa?",
    url: "https://visa.go.kr/openPage.do?LLANG=EN&MENU_ID=10201",
    publisher: "Korea Visa Portal, Korea Immigration Service",
    jurisdiction: "Republic of Korea",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "israel-pia-entry-country-data",
    title: "Israel Entry country and passport-type data",
    url: "https://israel-entry.piba.gov.il/api/getalldata",
    publisher: "Israel Population and Immigration Authority",
    jurisdiction: "Israel",
    kind: "official-dataset",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "israel-mfa-eta-il-approval",
    title: "Application for ETA-IL approval",
    url: "https://embassies.gov.il/berlin/en/node/6825",
    publisher: "Embassy of Israel in Berlin, Ministry of Foreign Affairs",
    jurisdiction: "Israel",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "israel-mfa-tourist-visa-country-table",
    title: "Tourist Visa Requirements for Foreign Nationals",
    url: "https://www.gov.il/en/departments/dynamiccollectors/ashrotzarim?skip=0",
    publisher: "Ministry of Foreign Affairs",
    jurisdiction: "Israel",
    kind: "official-dataset",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "israel-pia-tourist-b2-service",
    title: "Apply for tourist and visitor entry visas",
    url: "https://www.gov.il/en/service/request_for_tourist_visa_b2",
    publisher: "Israel Population and Immigration Authority",
    jurisdiction: "Israel",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "israel-mfa-eta-security-admission",
    title: "Israel entry information and ETA-IL notice",
    url: "https://embassies.gov.il/guatemala/en/announcements",
    publisher: "Embassy of Israel in Guatemala City, Ministry of Foreign Affairs",
    jurisdiction: "Israel",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "israel-mfa-evisa-pilot-india",
    title: "eVisa pilot in India",
    url: "https://embassies.gov.il/mumbai/en/announcements/evisa-israel",
    publisher: "Consulate General of Israel in Mumbai, Ministry of Foreign Affairs",
    jurisdiction: "Israel",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "sso-immigration-act-1959",
    title: "Singapore Immigration Act 1959",
    url: "https://sso.agc.gov.sg/Act/IA1959",
    publisher: "Singapore Statutes Online, Attorney-General's Chambers",
    jurisdiction: "Singapore",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "sso-immigration-exemption-visa-order-2026",
    title: "Immigration (Exemption from Singapore Visa) Order 2026",
    url: "https://sso.agc.gov.sg/SL/IA1959-S441-2026?DocDate=20260630",
    publisher: "Singapore Statutes Online, Attorney-General's Chambers",
    jurisdiction: "Singapore",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ica-visa-requirements",
    title: "Check if you need a Singapore entry visa",
    url: "https://www.ica.gov.sg/enter-transit-depart/entering-singapore/visa_requirements",
    publisher: "Singapore Immigration and Checkpoints Authority",
    jurisdiction: "Singapore",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ica-entering-singapore",
    title: "Entering Singapore",
    url: "https://www.ica.gov.sg/enter-transit-depart/entering-singapore",
    publisher: "Singapore Immigration and Checkpoints Authority",
    jurisdiction: "Singapore",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ica-sg-arrival-card",
    title: "SG Arrival Card with electronic health declaration",
    url: "https://www.ica.gov.sg/enter-transit-depart/entering-singapore/sg-arrival-card",
    publisher: "Singapore Immigration and Checkpoints Authority",
    jurisdiction: "Singapore",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ica-visa-free-transit-facility",
    title: "Singapore Visa Free Transit Facility",
    url: "https://www.ica.gov.sg/enter-transit-depart/entering-singapore/visa-free-transit-facility",
    publisher: "Singapore Immigration and Checkpoints Authority",
    jurisdiction: "Singapore",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mfa-check-singapore-visa",
    title: "Check if you need a Singapore visa",
    url: "https://www.mfa.gov.sg/visiting-singapore/check-if-you-need-a-singapore-visa/",
    publisher: "Singapore Ministry of Foreign Affairs",
    jurisdiction: "Singapore",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mfa-beijing-visa-information",
    title: "Singapore visa information for PRC passports",
    url: "https://beijing.mfa.gov.sg/consular-services/visa-information/",
    publisher: "Embassy of Singapore in Beijing",
    jurisdiction: "Singapore",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mfa-hong-kong-visa-information",
    title: "Singapore visa information for Hong Kong and Macao",
    url: "https://hongkong.mfa.gov.sg/consular-services/visa-information/",
    publisher: "Consulate-General of Singapore in Hong Kong",
    jurisdiction: "Singapore",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mfa-taipei-visa-information",
    title: "Singapore visa information for Taiwan passports",
    url: "https://taipei.mfa.gov.sg/consular-services/visa-information/",
    publisher: "Singapore Trade Office in Taipei",
    jurisdiction: "Singapore",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mfa-seoul-visa-information",
    title: "Singapore visa information for Korean passports",
    url: "https://seoul.mfa.gov.sg/consular-services/visa-information/",
    publisher: "Embassy of Singapore in Seoul",
    jurisdiction: "Singapore",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mfa-dubai-visa-information",
    title: "Singapore visa information for UAE passports",
    url: "https://dubai.mfa.gov.sg/consular-services/visa-information/",
    publisher: "Consulate-General of Singapore in Dubai",
    jurisdiction: "Singapore",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mfa-canberra-visa-information",
    title: "Singapore visa information for Australian passports",
    url: "https://canberra.mfa.gov.sg/consular-services/visa-information/",
    publisher: "High Commission of Singapore in Canberra",
    jurisdiction: "Singapore",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mfa-wellington-visa-information",
    title: "Singapore visa information for New Zealand passports",
    url: "https://wellington.mfa.gov.sg/visa-information/",
    publisher: "High Commission of Singapore in Wellington",
    jurisdiction: "Singapore",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mfa-washington-visa-entry",
    title: "Singapore visa information for United States passports",
    url: "https://washington.mfa.gov.sg/visa-and-entry-requirements/",
    publisher: "Embassy of Singapore in Washington, D.C.",
    jurisdiction: "Singapore",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "mfa-geneva-visa-information",
    title: "Singapore visa information for Swiss passports",
    url: "https://geneva-wto.mfa.gov.sg/consular-services/visa-information/",
    publisher: "Permanent Mission of Singapore in Geneva",
    jurisdiction: "Singapore",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "boca-taiwan-visa-exempt-entry",
    title: "Taiwan visa-exempt entry",
    url: "https://www.boca.gov.tw/cp-149-4486-7785a-2.html",
    publisher: "Bureau of Consular Affairs, Ministry of Foreign Affairs",
    jurisdiction: "Taiwan (Republic of China)",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "boca-taiwan-evisa-portal",
    title: "General information on Taiwan eVisa applications",
    url: "https://visawebapp.boca.gov.tw/BOCA_EVISA/MRV04FORM.do",
    publisher: "Bureau of Consular Affairs, Ministry of Foreign Affairs",
    jurisdiction: "Taiwan (Republic of China)",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "boca-taiwan-visa-statute",
    title: "Statute Governing the Issuance of ROC Visas in Foreign Passports",
    url: "https://www.boca.gov.tw/cp-160-268-b9f2c-2.html",
    publisher: "Bureau of Consular Affairs, Ministry of Foreign Affairs",
    jurisdiction: "Taiwan (Republic of China)",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "boca-taiwan-visa-enforcement-rules",
    title: "Enforcement Rules for the Issuance of ROC Visas to Foreign-Passport Holders",
    url: "https://www.boca.gov.tw/fp-160-269-14e8b-2.html",
    publisher: "Bureau of Consular Affairs, Ministry of Foreign Affairs",
    jurisdiction: "Taiwan (Republic of China)",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "nia-taiwan-nwhr-visiting",
    title: "Nationals without household registration visiting Taiwan",
    url: "https://www.immigration.gov.tw/5475/5478/141465/141808/141985/",
    publisher: "National Immigration Agency, Ministry of the Interior",
    jurisdiction: "Taiwan (Republic of China)",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "nia-taiwan-hk-macao-online-permit",
    title: "Hong Kong and Macao residents' online entry permits",
    url: "https://www.immigration.gov.tw/5475/5478/141465/141808/141979/",
    publisher: "National Immigration Agency, Ministry of the Interior",
    jurisdiction: "Taiwan (Republic of China)",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "nia-taiwan-arrival-card",
    title: "Taiwan Arrival Card",
    url: "https://www.immigration.gov.tw/5475/5478/141457/142068/398041/cp_news",
    publisher: "National Immigration Agency, Ministry of the Interior",
    jurisdiction: "Taiwan (Republic of China)",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "nia-taiwan-entry-bans",
    title: "Operation Directions for Entry Bans on Foreign Nationals",
    url: "https://www.immigration.gov.tw/5475/5478/141478/141482/148796/",
    publisher: "National Immigration Agency, Ministry of the Interior",
    jurisdiction: "Taiwan (Republic of China)",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ireland-isd-visa-nationality-table",
    title: "Ireland visa and non-visa required nationalities",
    url: "https://www.irishimmigration.ie/visa-non-visa-required-nationalities/",
    publisher: "Immigration Service Delivery, Ireland Department of Justice",
    jurisdiction: "Ireland",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ireland-immigration-act-2004-section-4",
    title: "Immigration Act 2004, section 4",
    url: "https://www.irishstatutebook.ie/eli/2004/act/1/section/4",
    publisher: "Irish Statute Book",
    jurisdiction: "Ireland",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ireland-visa-order-2014",
    title: "Immigration Act 2004 Visas Order 2014",
    url: "https://www.irishstatutebook.ie/eli/2014/si/473/made/en/print",
    publisher: "Irish Statute Book",
    jurisdiction: "Ireland",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ireland-visa-order-2026-no2",
    title: "Immigration Act 2004 Visas Amendment No. 2 Order 2026",
    url: "https://www.irishstatutebook.ie/eli/2026/si/242/made/en/",
    publisher: "Irish Statute Book",
    jurisdiction: "Ireland",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ireland-free-movement-regulations-2015",
    title: "European Communities Free Movement of Persons Regulations 2015",
    url: "https://www.irishstatutebook.ie/eli/2015/si/548/made/en/print",
    publisher: "Irish Statute Book",
    jurisdiction: "Ireland",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ireland-isd-eu-eea-switzerland",
    title: "Ireland entry for EU, EEA, and Swiss citizens",
    url: "https://www.irishimmigration.ie/eu-eea-country-or-switzerland/",
    publisher: "Immigration Service Delivery, Ireland Department of Justice",
    jurisdiction: "Ireland",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ireland-isd-common-travel-area",
    title: "Ireland Common Travel Area guidance",
    url: "https://www.irishimmigration.ie/at-the-border/common-travel-area/",
    publisher: "Immigration Service Delivery, Ireland Department of Justice",
    jurisdiction: "Ireland",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ireland-isd-short-stay-c-tourist-visa",
    title: "How to apply for an Irish short-stay C tourist visa",
    url: "https://www.irishimmigration.ie/coming-to-visit-ireland/how-to-apply-for-a-short-stay-c-visit-tourist-visa/",
    publisher: "Immigration Service Delivery, Ireland Department of Justice",
    jurisdiction: "Ireland",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ireland-avats-portal",
    title: "AVATS Irish online visa application system",
    url: "https://www.visas.inis.gov.ie/avats/OnlineHome.aspx",
    publisher: "Immigration Service Delivery, Ireland Department of Justice",
    jurisdiction: "Ireland",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "uk-immigration-rules-eta-national-list",
    title: "UK Immigration Rules Appendix ETA National List",
    url: "https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-eta-national-list",
    publisher: "UK Home Office",
    jurisdiction: "United Kingdom",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "uk-immigration-rules-eta",
    title: "UK Immigration Rules Appendix Electronic Travel Authorisation",
    url: "https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-electronic-travel-authorisation",
    publisher: "UK Home Office",
    jurisdiction: "United Kingdom",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "uk-immigration-rules-visitor-visa-national-list",
    title: "UK Immigration Rules Appendix Visitor Visa National List",
    url: "https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-visitor-visa-national-list",
    publisher: "UK Home Office",
    jurisdiction: "United Kingdom",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "uk-eta-apply",
    title: "Apply for a UK ETA",
    url: "https://www.gov.uk/eta/apply",
    publisher: "UK Home Office",
    jurisdiction: "United Kingdom",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "uk-standard-visitor-apply",
    title: "Apply for a UK Standard Visitor visa",
    url: "https://www.gov.uk/standard-visitor/apply-standard-visitor-visa",
    publisher: "UK Home Office",
    jurisdiction: "United Kingdom",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "uk-eta-when-not-needed",
    title: "When a UK ETA is not needed",
    url: "https://www.gov.uk/eta/when-not-need-eta",
    publisher: "UK Home Office",
    jurisdiction: "United Kingdom",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "uk-common-travel-area-guidance",
    title: "UK Common Travel Area guidance",
    url: "https://www.gov.uk/government/publications/common-travel-area-guidance/common-travel-area-guidance",
    publisher: "UK Cabinet Office and Home Office",
    jurisdiction: "United Kingdom",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "uk-immigration-act-right-of-abode",
    title: "UK Immigration Act 1971, section 2",
    url: "https://www.legislation.gov.uk/ukpga/1971/77/section/2",
    publisher: "UK legislation",
    jurisdiction: "United Kingdom",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "uk-immigration-act-irish-citizens",
    title: "UK Immigration Act 1971, section 3ZA",
    url: "https://www.legislation.gov.uk/ukpga/1971/77/section/3ZA",
    publisher: "UK legislation",
    jurisdiction: "United Kingdom",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "uk-transit-visa-overview",
    title: "UK transit visa overview",
    url: "https://www.gov.uk/transit-visa",
    publisher: "UK Home Office",
    jurisdiction: "United Kingdom",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ircc-entry-requirements-country",
    title: "What you need to enter Canada",
    url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/entry-requirements-country.html",
    publisher: "Immigration, Refugees and Citizenship Canada",
    jurisdiction: "Canada",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ircc-eta-eligibility",
    title: "Electronic travel authorization: who can apply",
    url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta/eligibility.html",
    publisher: "Immigration, Refugees and Citizenship Canada",
    jurisdiction: "Canada",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ircc-eta-x-eligibility",
    title: "Conditional eTA for citizens of some visa-required countries",
    url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta/eligibility/eta-x.html",
    publisher: "Immigration, Refugees and Citizenship Canada",
    jurisdiction: "Canada",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "ircc-eta-apply",
    title: "Electronic travel authorization: how to apply",
    url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta/apply.html",
    publisher: "Immigration, Refugees and Citizenship Canada",
    jurisdiction: "Canada",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "us-state-visitor-visa",
    title: "Visitor Visa",
    url: "https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html",
    publisher: "U.S. Department of State",
    jurisdiction: "United States",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "us-cfr-8-212-1",
    title: "8 CFR 212.1: documentary requirements for nonimmigrants",
    url: "https://www.govinfo.gov/link/cfr/8/212?link-type=pdf&sectionnum=1&year=mostrecent",
    publisher: "U.S. Government Publishing Office",
    jurisdiction: "United States",
    kind: "law",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "us-state-bcc",
    title: "Border Crossing Card",
    url: "https://travel.state.gov/content/travel/en/us-visas/tourism-visit/border-crossing-card.html",
    publisher: "U.S. Department of State",
    jurisdiction: "United States",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "us-uscis-fsm-rmi-cofa",
    title: "Status of citizens of Micronesia and the Marshall Islands",
    url: "https://www.uscis.gov/sites/default/files/document/fact-sheets/FactSheet-Status_of_Citizens_of_Micronesia_Marshalls_Islands.pdf",
    publisher: "U.S. Citizenship and Immigration Services",
    jurisdiction: "United States",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "us-uscis-palau-cofa",
    title: "Status of citizens of Palau",
    url: "https://www.uscis.gov/sites/default/files/document/fact-sheets/SAVEfactsheetStatusofCitizensoftheRepublicofPalau.pdf",
    publisher: "U.S. Citizenship and Immigration Services",
    jurisdiction: "United States",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "us-cbp-lpr-entry-documents",
    title: "Documents for returning lawful permanent residents",
    url: "https://www.help.cbp.gov/s/article/Article1287?language=en_US",
    publisher: "U.S. Customs and Border Protection",
    jurisdiction: "United States",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "us-cbp-us-citizen-entry-documents",
    title: "Documents for U.S. citizens entering the United States",
    url: "https://www.help.cbp.gov/s/article/Article-1467?language=en_US",
    publisher: "U.S. Customs and Border Protection",
    jurisdiction: "United States",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "us-state-vwp",
    title: "Visa Waiver Program",
    url: "https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visa-waiver-program.html",
    publisher: "U.S. Department of State",
    jurisdiction: "United States",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "hong-kong-visitor-requirements-2026-08",
    title: "Visit visa and entry permit requirements for Hong Kong",
    url: "https://www.immd.gov.hk/eng/services/visas/visit-transit/visit-visa-entry-permit.html",
    publisher: "Hong Kong Immigration Department",
    jurisdiction: "Hong Kong SAR",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "hong-kong-special-arrangements",
    title: "Entry arrangements for Mainland, Macao, Taiwan and overseas Chinese residents",
    url: "https://www.immd.gov.hk/eng/services/visas/overseas-chinese-entry-arrangement.html",
    publisher: "Hong Kong Immigration Department",
    jurisdiction: "Hong Kong SAR",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "hong-kong-india-par-current",
    title: "Pre-arrival registration for Indian nationals",
    url: "https://www.immd.gov.hk/eng/services/visas/pre-arrival_registration_for_indian_nationals.html",
    publisher: "Hong Kong Immigration Department",
    jurisdiction: "Hong Kong SAR",
    kind: "official-portal",
    language: "English",
    reviewedAt: "2026-08-20",
  },
  {
    id: "hong-kong-india-par-introduction",
    title: "Online pre-arrival registration for Indian nationals to visit Hong Kong",
    url: "https://www.immd.gov.hk/eng/press/press-releases/20161212.html",
    publisher: "Hong Kong Immigration Department",
    jurisdiction: "Hong Kong SAR",
    kind: "government-guidance",
    language: "English",
    reviewedAt: "2026-08-20",
  },
] as const;

const EU_EEA_SWISS_COUNTRY_NAMES: Record<(typeof EU_EEA_SWISS_FREE_MOVEMENT_DESTINATION_CODES)[number], string> = {
  AT: "Austria",
  BE: "Belgium",
  BG: "Bulgaria",
  HR: "Croatia",
  CY: "Cyprus",
  CZ: "Czechia",
  DK: "Denmark",
  EE: "Estonia",
  FI: "Finland",
  FR: "France",
  DE: "Germany",
  GR: "Greece",
  HU: "Hungary",
  IT: "Italy",
  LV: "Latvia",
  LT: "Lithuania",
  LU: "Luxembourg",
  MT: "Malta",
  NL: "the Netherlands",
  PL: "Poland",
  PT: "Portugal",
  RO: "Romania",
  SK: "Slovakia",
  SI: "Slovenia",
  ES: "Spain",
  SE: "Sweden",
  IS: "Iceland",
  LI: "Liechtenstein",
  NO: "Norway",
  CH: "Switzerland",
};

function freeMovementSourceIds(destinationCode: string): readonly string[] {
  if (destinationCode === "CH") {
    return ["eu-switzerland-free-movement", "efta-vaduz-convention", "ch-sem-eu-efta-entry", "ch-sem-free-movement-overview"];
  }
  if (["IS", "LI", "NO"].includes(destinationCode)) {
    return ["eu-2004-38-free-movement", "efta-eea-2004-38", "efta-vaduz-convention"];
  }
  return ["eu-2004-38-free-movement", "efta-eea-2004-38", "eu-switzerland-free-movement"];
}

const EU_EEA_SWISS_FREE_MOVEMENT_POLICIES: readonly VisaPolicyEvidence[] =
  EU_EEA_SWISS_FREE_MOVEMENT_DESTINATION_CODES.flatMap((destinationCode) => {
    const countryName = EU_EEA_SWISS_COUNTRY_NAMES[destinationCode];
    return [
      {
        id: `eu-eea-domestic-${destinationCode.toLowerCase()}`,
        title: `${countryName} passport holder entering ${countryName}: citizenship`,
        summary: `Citizenship, rather than visitor-entry access, governs a ${countryName} national entering ${countryName}.`,
        status: "citizenship",
        destinationCodes: [destinationCode],
        passportCodes: [destinationCode],
        conditions: [
          "This is a same-country citizenship normalization, not a cross-border visitor rule.",
          "It does not determine document, family-member, public-policy, or associated-territory rules.",
        ],
        sourceIds: freeMovementSourceIds(destinationCode),
      },
      {
        id: `eu-eea-swiss-free-movement-to-${destinationCode.toLowerCase()}`,
        title: `European free-movement passports to ${countryName}`,
        summary: `Nationals of the listed EU, EEA, and Swiss states may enter ${countryName} without a visa under the applicable free-movement framework.`,
        status: "visa_free",
        destinationCodes: [destinationCode],
        passportCodes: EU_EEA_SWISS_FREE_MOVEMENT_PASSPORT_CODES.filter((code) => code !== destinationCode),
        conditions: [
          "Short entry requires a valid passport or, where accepted, national identity card; longer residence can require registration or a permit.",
          "Third-country family members, residents, refugee or alien documents, and non-national travel documents are outside this passport cohort.",
          "Public-policy, public-security, public-health, and territory restrictions remain applicable.",
        ],
        sourceIds: freeMovementSourceIds(destinationCode),
      },
    ] satisfies VisaPolicyEvidence[];
  });

const EU_ADDITIONAL_WAIVER_AGREEMENTS = [
  { code: "AE", name: "United Arab Emirates", adjective: "Emirati", provisionalFrom: "2015-05-06", agreementSourceId: "eu-ae-waiver-agreement" },
  { code: "DM", name: "Dominica", adjective: "Dominican", provisionalFrom: "2015-05-28", agreementSourceId: "eu-dm-waiver-agreement" },
  { code: "FM", name: "Micronesia", adjective: "Micronesian", provisionalFrom: "2016-09-20", agreementSourceId: "eu-fm-waiver-agreement" },
  { code: "GD", name: "Grenada", adjective: "Grenadian", provisionalFrom: "2015-05-28", formalFrom: "2019-02-01", agreementSourceId: "eu-gd-waiver-agreement", entrySourceId: "eu-gd-waiver-entry-into-force" },
  { code: "KI", name: "Kiribati", adjective: "Kiribati", provisionalFrom: "2016-06-24", agreementSourceId: "eu-ki-waiver-agreement" },
  { code: "LC", name: "Saint Lucia", adjective: "Saint Lucian", provisionalFrom: "2015-05-28", formalFrom: "2023-11-01", agreementSourceId: "eu-lc-waiver-agreement", entrySourceId: "eu-lc-waiver-entry-into-force" },
  { code: "MH", name: "Marshall Islands", adjective: "Marshallese", provisionalFrom: "2016-06-28", agreementSourceId: "eu-mh-waiver-agreement" },
  { code: "PW", name: "Palau", adjective: "Palauan", provisionalFrom: "2015-12-08", agreementSourceId: "eu-pw-waiver-agreement" },
  { code: "TL", name: "Timor-Leste", adjective: "Timorese", provisionalFrom: "2015-05-28", formalFrom: "2022-05-01", agreementSourceId: "eu-tl-waiver-agreement", entrySourceId: "eu-tl-waiver-entry-into-force" },
  { code: "TO", name: "Tonga", adjective: "Tongan", provisionalFrom: "2015-11-21", agreementSourceId: "eu-to-waiver-agreement" },
  { code: "TV", name: "Tuvalu", adjective: "Tuvaluan", provisionalFrom: "2016-07-01", formalFrom: "2019-02-01", agreementSourceId: "eu-tv-waiver-agreement", entrySourceId: "eu-tv-waiver-entry-into-force" },
  { code: "VC", name: "Saint Vincent and the Grenadines", adjective: "Vincentian", provisionalFrom: "2015-05-28", formalFrom: "2023-05-01", agreementSourceId: "eu-vc-waiver-agreement", entrySourceId: "eu-vc-waiver-entry-into-force" },
] as const;

const EU_ADDITIONAL_WAIVER_POLICIES: readonly VisaPolicyEvidence[] = EU_ADDITIONAL_WAIVER_AGREEMENTS.flatMap((agreement) => {
  const sourceIds = ["eu-2018-1806-current", agreement.agreementSourceId];
  if ("entrySourceId" in agreement) sourceIds.push(agreement.entrySourceId);
  const legalState = "formalFrom" in agreement
    ? `provisionally applied from ${agreement.provisionalFrom} and formally in force from ${agreement.formalFrom}`
    : `provisionally applied from ${agreement.provisionalFrom}; no final entry-into-force notice was located in this review`;
  return [
    {
      id: `eu-${agreement.code.toLowerCase()}-ordinary-passports-to-eu`,
      title: `${agreement.adjective} ordinary passports gained covered EU short-stay access`,
      summary: `The EU–${agreement.name} agreement is ${legalState}.`,
      status: "visa_free",
      destinationCodes: EU_AGREEMENT_DESTINATION_CODES,
      passportCodes: [agreement.code],
      effectiveFrom: agreement.provisionalFrom,
      conditions: [
        "The waiver is limited to valid ordinary passports and short stays of no more than 90 days in any 180-day period.",
        "Paid activity is excluded, and ordinary entry conditions and refusal powers continue to apply.",
        "Ireland is excluded; France and the Netherlands are covered only in their European territories.",
        "The agreement does not itself establish access to Norway, Iceland, Switzerland, or Liechtenstein.",
      ],
      sourceIds,
      allowedStays: [{
        label: "Up to 90 days in any 180-day period",
        maxDays: 90,
        withinDays: 180,
        basis: "rolling_period",
      }],
    },
    {
      id: `eu-ordinary-passports-to-${agreement.code.toLowerCase()}`,
      title: `Covered EU ordinary passports gained ${agreement.name} short-stay access`,
      summary: `The reciprocal EU–${agreement.name} agreement is ${legalState}.`,
      status: "visa_free",
      destinationCodes: [agreement.code],
      passportCodes: EU_AGREEMENT_PASSPORT_CODES,
      effectiveFrom: agreement.provisionalFrom,
      conditions: [
        "The waiver is limited to valid ordinary passports and short stays of no more than 90 days in any 180-day period.",
        "Paid activity is excluded, and ordinary entry conditions and refusal powers continue to apply.",
        "Ireland is outside the agreement.",
      ],
      sourceIds,
      allowedStays: [{
        label: "Up to 90 days in any 180-day period",
        maxDays: 90,
        withinDays: 180,
        basis: "rolling_period",
      }],
    },
  ] satisfies VisaPolicyEvidence[];
});

export const CONDITIONAL_VISA_EVIDENCE: readonly ConditionalVisaEvidence[] = [
  ...(REVIEWED_VISA_EVIDENCE.conditional ?? []),
  {
    id: "turkiye-algeria-demographic-and-document-split",
    title: "Türkiye applies age- and document-dependent routes to Algerian visitors",
    summary: "The official rule divides Algerian ordinary-passport holders between exemption, conditional eVisa eligibility, and prior-visa routes.",
    reason: "demographic_dependent",
    destinationCodes: ["TR"],
    passportCodes: ["DZ"],
    possibleStatuses: ["visa_free", "evisa", "visa_required"],
    conditions: ["The applicable route depends on the traveller's age and qualifying supporting documents."],
    sourceIds: ["turkiye-mfa-current-algeria-ordinary-visitor-regime-2026"],
  },
  {
    id: "turkiye-egypt-demographic-and-document-split",
    title: "Türkiye applies age- and document-dependent routes to Egyptian visitors",
    summary: "The official rule divides Egyptian ordinary-passport holders between unconditional eVisa, conditional eVisa, and prior-visa routes.",
    reason: "demographic_dependent",
    destinationCodes: ["TR"],
    passportCodes: ["EG"],
    possibleStatuses: ["evisa", "visa_required"],
    conditions: ["Age and qualifying third-country visas or residence permits affect eligibility."],
    sourceIds: ["turkiye-mfa-current-egypt-ordinary-visitor-regime-2026"],
  },
  {
    id: "turkiye-iraq-demographic-and-document-split",
    title: "Türkiye applies age- and document-dependent routes to Iraqi visitors",
    summary: "The official rule divides Iraqi ordinary-passport holders between visa exemption, conditional eVisa, and prior-visa routes.",
    reason: "demographic_dependent",
    destinationCodes: ["TR"],
    passportCodes: ["IQ"],
    possibleStatuses: ["visa_free", "evisa", "visa_required"],
    conditions: ["The applicable route depends on age and qualifying supporting documents."],
    sourceIds: ["turkiye-mfa-current-iraq-ordinary-visitor-regime-2026"],
  },
  {
    id: "turkiye-libya-demographic-and-document-split",
    title: "Türkiye applies age- and document-dependent routes to Libyan visitors",
    summary: "The official rule divides Libyan ordinary-passport holders between visa exemption, conditional eVisa, and prior-visa routes.",
    reason: "demographic_dependent",
    destinationCodes: ["TR"],
    passportCodes: ["LY"],
    possibleStatuses: ["visa_free", "evisa", "visa_required"],
    conditions: ["The applicable route depends on age and qualifying supporting documents."],
    sourceIds: ["turkiye-mfa-current-libya-ordinary-visitor-regime-2026"],
  },
  {
    id: "libya-turkiye-demographic-split",
    title: "Libya's visitor checker returns different routes by traveller profile",
    summary: "The official checker returns both exemption and electronic-application outcomes for Turkish ordinary-passport holders.",
    reason: "demographic_dependent",
    destinationCodes: ["LY"],
    passportCodes: ["TR"],
    possibleStatuses: ["visa_free", "evisa"],
    sourceIds: [
      "libya-lana-evisa-national-platform-activation-2026",
      "libya-evisa-live-ordinary-passport-and-visa-types-2026",
      "libya-evisa-live-turkey-country-configuration-2026",
      "libya-evisa-live-turkey-age-checker-2026",
    ],
  },
  {
    id: "jordan-morocco-demographic-split",
    title: "Jordan's arrival route for Moroccan visitors depends on traveller profile",
    summary: "The official nationality table applies a demographic exception to the general visa-on-arrival route for Moroccan ordinary-passport holders.",
    reason: "demographic_dependent",
    destinationCodes: ["JO"],
    passportCodes: ["MA"],
    possibleStatuses: ["visa_on_arrival", "visa_required"],
    sourceIds: [
      "jordan-tourism-board-live-nationality-visa-table-2026",
      "jordan-moi-current-restricted-nationalities-definition-2026",
    ],
  },
];

const BASE_VISA_POLICY_EVIDENCE: readonly VisaPolicyEvidence[] = [
  ...REVIEWED_VISA_EVIDENCE.policies,
  ...EU_EEA_SWISS_FREE_MOVEMENT_POLICIES,
  ...EU_ADDITIONAL_WAIVER_POLICIES,
  {
    id: "angola-tourist-exemption-2023",
    title: "Tourist visa exemption took effect for 98 nationalities",
    summary: "Presidential Decree 189/23 exempts listed nationals from an Angolan tourist visa for short visits.",
    status: "visa_free",
    destinationCodes: ["AO"],
    passportCodes: ANGOLA_TOURIST_VISA_EXEMPT_CODES,
    effectiveFrom: "2023-09-29",
    announcedOn: "2023-10-02",
    conditions: [
      "Tourist visits only.",
      "Up to 30 days per entry and 90 days in a calendar year.",
      "A passport valid for more than six months and other border formalities may still be required.",
    ],
    sourceIds: ["angola-decree-189-23"],
  },
  {
    id: "kenya-citizens-no-eta-2025",
    title: "Kenyan citizens are exempt from ETA",
    summary: "Kenyan citizens do not complete an electronic travel authorisation to enter their country.",
    status: "citizenship",
    destinationCodes: ["KE"],
    passportCodes: ["KE"],
    effectiveFrom: "2025-05-30",
    conditions: ["This does not determine treatment of a non-Kenyan passport held by a dual citizen."],
    sourceIds: ["kenya-eta-exempt-page"],
  },
  {
    id: "kenya-eac-eta-exemption-2025",
    title: "East African Partner State citizens are ETA-exempt",
    summary: "Citizens of the six named East African Partner States are exempt from Kenya's ETA requirement.",
    status: "visa_free",
    destinationCodes: ["KE"],
    passportCodes: KENYA_EAC_ETA_EXEMPT_CODES,
    effectiveFrom: "2025-05-30",
    conditions: [
      "The exemption applies for stays not exceeding 180 days.",
      "This visitor-access classification does not establish residence, work, or special-document rights.",
    ],
    sourceIds: ["kenya-gazette-ln-93-2025", "kenya-eta-exempt-page"],
  },
  {
    id: "kenya-90-day-national-eta-exemption-2025",
    title: "Listed nationals are ETA-exempt for up to 90 days",
    summary: "Kenya's current official guidance exempts the listed nationalities from ETA for stays not exceeding 90 days.",
    status: "visa_free",
    destinationCodes: ["KE"],
    passportCodes: KENYA_90_DAY_ETA_EXEMPT_CODES,
    effectiveFrom: "2025-05-30",
    conditions: [
      "The exemption applies for stays not exceeding 90 days.",
      "The Gazette contains apparent country-name and duration typographical errors; the current operational list is used where it resolves them.",
    ],
    sourceIds: ["kenya-gazette-ln-93-2025", "kenya-eta-2025-guidance"],
  },
  {
    id: "kenya-60-day-african-national-eta-exemption-2025",
    title: "Listed African nationals are ETA-exempt for up to 60 days",
    summary: "Kenya's current official guidance exempts the listed African nationalities from ETA for stays not exceeding 60 days.",
    status: "visa_free",
    destinationCodes: ["KE"],
    passportCodes: KENYA_60_DAY_ETA_EXEMPT_CODES,
    effectiveFrom: "2025-05-30",
    conditions: [
      "The exemption applies for stays not exceeding 60 days.",
      "The Gazette also places Seychelles in its 90-day list; the current operational guidance places it in the 60-day list.",
    ],
    sourceIds: ["kenya-gazette-ln-93-2025", "kenya-eta-2025-guidance"],
  },
  {
    id: "kenya-other-visitors-eta-2025",
    title: "Other ordinary-passport visitors require a Kenya ETA",
    summary: "Visitors outside the official nationality and document exemptions must obtain an approved electronic travel authorisation before beginning their journey.",
    status: "eta",
    destinationCodes: ["KE"],
    excludedPassportCodes: ["KE", ...KENYA_NON_NATIONAL_ETA_EXEMPT_CODES],
    effectiveFrom: "2025-05-30",
    conditions: [
      "An ETA is not final authority to enter Kenya.",
      "Separate exemptions apply to qualifying permit, re-entry, transit, crew, laissez-passer, diplomatic, official, service, special-passport, and British-military travellers.",
      "Saint Kitts and Nevis remains excluded from this policy pending an official correction of the published name 'St. Kitts and Navis'.",
    ],
    sourceIds: ["kenya-gazette-ln-93-2025", "kenya-eta-2025-guidance"],
    application: {
      url: "https://etakenya.go.ke/how-to-apply",
      label: "Apply on the official Kenya ETA portal",
      processingTime: "The immigration service says processing typically takes three working days and may take longer.",
      steps: [
        "Open the official Kenya ETA service before travel.",
        "Provide the requested passport, contact, itinerary, accommodation, and supporting information.",
        "Submit the application and obtain approval before beginning the journey.",
      ],
    },
  },
  {
    id: "drc-electronic-visa-current",
    title: "The official DR Congo eVisa route is available",
    summary: "The migration authority states that foreign visitors may request an eVisa online for tourism, family visits, or business travel.",
    status: "evisa",
    destinationCodes: ["CD"],
    conditions: [
      "The eVisa must be obtained before travel.",
      "The official FAQ describes a single-entry airport visa process and publishes current validity, fee, and processing details.",
    ],
    sourceIds: ["drc-evisa-faq", "drc-evisa-portal"],
    application: {
      url: "https://evisa.gouv.cd/",
      label: "Apply on the official DR Congo eVisa portal",
      processingTime: "The official FAQ states a 72-hour processing period after receipt.",
      steps: [
        "Create an account on the official eVisa portal.",
        "Complete the request and pay the administrative charge shown by the portal.",
        "Wait for the migration authority's analysis and follow any payment instructions.",
        "Download the issued eVisa PDF and retain it for travel.",
      ],
    },
  },
  {
    id: "eu-brazil-short-stay-waiver-2012",
    title: "EU–Brazil short-stay visa waiver entered into force",
    summary: "The reciprocal agreement permits short visa-free stays for citizens of Brazil and European Union member states.",
    status: "visa_free",
    destinationCodes: ["BR"],
    passportCodes: EU_PASSPORT_CODES,
    effectiveFrom: "2012-10-01",
    conditions: ["Short stays only; work and residence remain outside the waiver."],
    sourceIds: ["eu-brazil-waiver"],
  },
  {
    id: "eu-hksar-passport-short-stay-exemption",
    title: "HKSAR passports are visa-exempt in the EU and Schengen area",
    summary: "Regulation (EU) 2018/1806 exempts Hong Kong SAR passport holders from short-stay visa requirements across the covered EU and Schengen destinations.",
    status: "visa_free",
    destinationCodes: HKSAR_EU_SCHENGEN_VISA_FREE_DESTINATION_CODES,
    passportCodes: ["HK"],
    conditions: [
      "Only holders of a Hong Kong Special Administrative Region passport are covered.",
      "Stays may not exceed 90 days in any 180-day period.",
      "Ireland applies its own visa policy and is not covered by this policy.",
      "Cyprus is covered through the EU regulation but is not yet part of the border-control-free Schengen area.",
    ],
    sourceIds: ["eu-visa-regulation-2018-1806", "eu-schengen-visa-policy"],
  },
  {
    id: "eu-colombia-colombian-passports-to-eu-2015",
    title: "Colombian ordinary passports gained a covered EU short-stay waiver",
    summary: "Colombian citizens holding valid ordinary passports may enter the covered EU Member States without a visa for short stays.",
    status: "visa_free",
    destinationCodes: EU_AGREEMENT_DESTINATION_CODES,
    passportCodes: ["CO"],
    effectiveFrom: "2015-12-03",
    conditions: [
      "The agreement was provisionally applied from 3 December 2015 and entered into force on 1 January 2017.",
      "Paid activity is excluded; applicable EU, Member State, and Colombian rules continue to govern it.",
      "The maximum stay is 90 days in any moving 180-day period.",
      "Ireland is excluded, and France and the Netherlands are covered only in their European territories.",
    ],
    sourceIds: [
      "eu-colombia-waiver-agreement",
      "eu-colombia-provisional-application",
      "eu-colombia-entry-into-force-corrigendum",
    ],
  },
  {
    id: "eu-colombia-eu-passports-to-colombia-2015",
    title: "Covered EU ordinary passports gained Colombia short-stay access",
    summary: "Citizens of the covered EU Member States holding valid ordinary passports may enter Colombia without a visa for short stays.",
    status: "visa_free",
    destinationCodes: ["CO"],
    passportCodes: EU_AGREEMENT_PASSPORT_CODES,
    effectiveFrom: "2015-12-03",
    conditions: [
      "The agreement was provisionally applied from 3 December 2015 and entered into force on 1 January 2017.",
      "Paid activity is excluded; applicable EU, Member State, and Colombian rules continue to govern it.",
      "The maximum stay is 90 days in any moving 180-day period.",
      "Ireland is outside the agreement.",
    ],
    sourceIds: [
      "eu-colombia-waiver-agreement",
      "eu-colombia-provisional-application",
      "eu-colombia-entry-into-force-corrigendum",
    ],
  },
  {
    id: "eu-peru-peruvian-passports-to-eu-2016",
    title: "Peruvian ordinary passports gained a covered EU short-stay waiver",
    summary: "Peruvian citizens holding valid ordinary passports may enter the covered EU Member States without a visa for short stays.",
    status: "visa_free",
    destinationCodes: EU_AGREEMENT_DESTINATION_CODES,
    passportCodes: ["PE"],
    effectiveFrom: "2016-03-15",
    conditions: [
      "The agreement was provisionally applied from 15 March 2016 and entered into force on 1 November 2016.",
      "Paid activity is excluded; applicable EU, Member State, and Peruvian rules continue to govern it.",
      "The maximum stay is 90 days in any moving 180-day period.",
      "Ireland is excluded, and France and the Netherlands are covered only in their European territories.",
    ],
    sourceIds: ["eu-peru-waiver-agreement", "eu-peru-provisional-application"],
  },
  {
    id: "eu-peru-eu-passports-to-peru-2016",
    title: "Covered EU ordinary passports gained Peru short-stay access",
    summary: "Citizens of the covered EU Member States holding valid ordinary passports may enter Peru without a visa for short stays.",
    status: "visa_free",
    destinationCodes: ["PE"],
    passportCodes: EU_AGREEMENT_PASSPORT_CODES,
    effectiveFrom: "2016-03-15",
    conditions: [
      "The agreement was provisionally applied from 15 March 2016 and entered into force on 1 November 2016.",
      "Paid activity is excluded; applicable EU, Member State, and Peruvian rules continue to govern it.",
      "The maximum stay is 90 days in any moving 180-day period.",
      "Ireland is outside the agreement.",
    ],
    sourceIds: ["eu-peru-waiver-agreement", "eu-peru-provisional-application"],
  },
  {
    id: "eu-schengen-annex-i-ordinary-passports",
    title: "EU and Schengen Annex I ordinary passports require visas",
    summary: "The current EU regulation places these nationalities in Annex I, requiring a short-stay visa at covered external borders.",
    status: "visa_required",
    destinationCodes: EU_SCHENGEN_VISA_POLICY_DESTINATION_CODES,
    passportCodes: EU_SCHENGEN_ANNEX_I_ORDINARY_PASSPORT_CODES,
    conditions: [
      "Vanuatu has required a visa under Annex I since 3 February 2025.",
      "This ordinary-passport cohort excludes Member State exceptions for diplomatic, service, official, or special passports.",
      "The destinations are the 29 Schengen countries plus Cyprus; Ireland operates its own visa policy.",
    ],
    sourceIds: ["eu-2018-1806-current", "eu-2025-11-vanuatu", "ec-schengen-area"],
  },
  {
    id: "eu-schengen-annex-ii-unconditional-ordinary-passports",
    title: "EU and Schengen Annex II ordinary passports are visa-exempt",
    summary: "The current EU regulation exempts these ordinary-passport nationalities from short-stay visas at covered external borders.",
    status: "visa_free",
    destinationCodes: EU_SCHENGEN_VISA_POLICY_DESTINATION_CODES,
    passportCodes: EU_SCHENGEN_ANNEX_II_UNCONDITIONAL_CODES,
    conditions: [
      "The exemption applies for stays of no more than 90 days in any 180-day period.",
      "Entries with biometric, document, or agreement conditions are modelled separately.",
      "The destinations are the 29 Schengen countries plus Cyprus; Ireland operates its own visa policy.",
    ],
    sourceIds: ["eu-2018-1806-current", "ec-schengen-area"],
  },
  {
    id: "eu-schengen-annex-ii-biometric-ordinary-passports",
    title: "Listed biometric ordinary passports are visa-exempt",
    summary: "Annex II exempts these nationalities only when the passport meets its stated ICAO biometric condition.",
    status: "visa_free",
    destinationCodes: EU_SCHENGEN_VISA_POLICY_DESTINATION_CODES,
    passportCodes: EU_SCHENGEN_ANNEX_II_BIOMETRIC_CODES,
    conditions: [
      "The passport must be biometric and meet the ICAO standards identified in Annex II.",
      "The exemption applies for stays of no more than 90 days in any 180-day period.",
    ],
    sourceIds: ["eu-2018-1806-current", "ec-schengen-area"],
  },
  {
    id: "eu-schengen-georgian-biometric-ordinary-passports",
    title: "Georgian biometric ordinary passports remain visa-exempt",
    summary: "Georgia's biometric ordinary passports remain Annex II visa-exempt despite the 2026 suspension for official passport classes.",
    status: "visa_free",
    destinationCodes: EU_SCHENGEN_VISA_POLICY_DESTINATION_CODES,
    passportCodes: ["GE"],
    conditions: [
      "The passport must be biometric and meet ICAO standards.",
      "The March 2026 suspension applies to diplomatic, service, and official passports rather than ordinary passports.",
      "The exemption applies for stays of no more than 90 days in any 180-day period.",
    ],
    sourceIds: ["eu-2018-1806-current", "eu-2026-496-georgia", "ec-schengen-area"],
  },
  {
    id: "eu-schengen-serbian-biometric-ordinary-passports",
    title: "Serbian biometric ordinary passports are visa-exempt",
    summary: "Annex II exempts Serbian biometric passports, including those issued by the Serbian Coordination Directorate.",
    status: "visa_free",
    destinationCodes: EU_SCHENGEN_VISA_POLICY_DESTINATION_CODES,
    passportCodes: ["RS"],
    conditions: [
      "The passport must be biometric and meet ICAO standards.",
      "The exemption applies for stays of no more than 90 days in any 180-day period.",
    ],
    sourceIds: ["eu-2018-1806-current", "ec-schengen-area"],
  },
  {
    id: "eu-schengen-kosovo-biometric-ordinary-passports",
    title: "Kosovo biometric ordinary passports became visa-exempt",
    summary: "Annex II exempts Kosovo biometric passports for covered short stays from 1 January 2024.",
    status: "visa_free",
    destinationCodes: EU_SCHENGEN_VISA_POLICY_DESTINATION_CODES,
    passportCodes: ["XK"],
    effectiveFrom: "2024-01-01",
    conditions: [
      "The passport must be biometric and meet ICAO standards.",
      "The exemption applies for stays of no more than 90 days in any 180-day period.",
    ],
    sourceIds: ["eu-2018-1806-current", "ec-schengen-area"],
  },
  {
    id: "eu-schengen-macao-sar-passports",
    title: "Macao SAR passports are visa-exempt",
    summary: "Annex II exempts holders of Macao Special Administrative Region passports for covered short stays.",
    status: "visa_free",
    destinationCodes: EU_SCHENGEN_VISA_POLICY_DESTINATION_CODES,
    passportCodes: ["MO"],
    conditions: [
      "Only a Macao Special Administrative Region passport is covered.",
      "The exemption applies for stays of no more than 90 days in any 180-day period.",
    ],
    sourceIds: ["eu-2018-1806-current", "ec-schengen-area"],
  },
  {
    id: "eu-schengen-taiwan-identity-number-passports",
    title: "Taiwan passports containing an identity number are visa-exempt",
    summary: "Annex II exempts Taiwan passports that contain the holder's identity card number for covered short stays.",
    status: "visa_free",
    destinationCodes: EU_SCHENGEN_VISA_POLICY_DESTINATION_CODES,
    passportCodes: ["TW"],
    conditions: [
      "The passport must contain an identity card number.",
      "The exemption applies for stays of no more than 90 days in any 180-day period.",
    ],
    sourceIds: ["eu-2018-1806-current", "ec-schengen-area"],
  },
  {
    id: "eu-schengen-british-citizen-passports",
    title: "British citizen passports are visa-exempt",
    summary: "Annex II exempts British citizen ordinary passports for covered short stays.",
    status: "visa_free",
    destinationCodes: EU_SCHENGEN_VISA_POLICY_DESTINATION_CODES,
    passportCodes: ["GB"],
    conditions: [
      "The exemption does not establish access for British Overseas, British subject, or British protected-person document classes.",
      "The exemption applies for stays of no more than 90 days in any 180-day period.",
    ],
    sourceIds: ["eu-2018-1806-current", "ec-schengen-area"],
  },
  {
    id: "australia-citizens-automatic-entry",
    title: "Australian passport holders do not need a visa",
    summary: "Australian citizens enter Australia using their Australian passport rather than a visitor visa.",
    status: "citizenship",
    destinationCodes: ["AU"],
    passportCodes: ["AU"],
    conditions: [
      "This citizenship rule does not describe non-citizen Australian travel documents.",
      "An Australian citizen cannot use an ETA through another eligible passport.",
    ],
    sourceIds: ["home-affairs-entering-australia", "home-affairs-eta-601"],
  },
  {
    id: "australia-new-zealand-special-category-visa",
    title: "New Zealand citizens obtain a Special Category visa on arrival",
    summary: "New Zealand citizens travelling on a valid New Zealand passport can apply for subclass 444 on entry.",
    status: "visa_on_arrival",
    destinationCodes: ["AU"],
    passportCodes: ["NZ"],
    conditions: [
      "The traveller must be a New Zealand citizen using a valid New Zealand passport.",
      "The Special Category visa is granted only if its criteria, including relevant character requirements, are met.",
      "The rule does not extend to non-New Zealand family members.",
    ],
    sourceIds: ["home-affairs-entering-australia", "home-affairs-new-zealand-citizens"],
    application: {
      url: "https://immi.homeaffairs.gov.au/entering-and-leaving-australia/new-zealand-citizens",
      label: "Read the official New Zealand citizen entry guidance",
      steps: [
        "Travel with a valid New Zealand passport.",
        "Apply for the Special Category visa at entry.",
        "Meet the visa criteria at the border.",
      ],
    },
  },
  {
    id: "australia-eta-601-eligible-passports",
    title: "Listed passports qualify for Australia's ETA",
    summary: "These passport holders can use the Electronic Travel Authority subclass 601 for qualifying visitor travel.",
    status: "eta",
    destinationCodes: ["AU"],
    passportCodes: AUSTRALIA_ETA_CODES,
    conditions: [
      "The traveller must hold a valid eligible passport and be outside Australia when applying and when the ETA is granted.",
      "Taiwan official and diplomatic passports are excluded; British document status and other non-citizen documents have separate conditions.",
      "Visitor stays are generally limited to three months per entry during the ETA's 12-month validity.",
      "Criminal history can require a Visitor visa subclass 600 instead, and grant does not guarantee entry.",
    ],
    sourceIds: ["home-affairs-eta-601", "home-affairs-visitor-600-tourist"],
    application: {
      url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601",
      label: "Follow the official Australian ETA application guidance",
      steps: [
        "Confirm that the passport and journey qualify for subclass 601.",
        "Apply from outside Australia using the Australian ETA app.",
        "Travel only after grant using the passport linked to the ETA.",
      ],
    },
  },
  {
    id: "australia-evisitor-651-primary-passports",
    title: "Listed passports use Australia's eVisitor route",
    summary: "These passport holders can apply online for eVisitor subclass 651 for qualifying visitor travel.",
    status: "evisa",
    destinationCodes: ["AU"],
    passportCodes: AUSTRALIA_EVISITOR_ONLY_CODES,
    conditions: [
      "The traveller must be a citizen holding a valid listed passport and be outside Australia when applying and when decided.",
      "Visitor stays are generally limited to three months per entry during the eVisitor's 12-month travel period.",
      "Criminal or health history can require a Visitor visa subclass 600 instead, and grant does not guarantee entry.",
      "Passport codes that can use both ETA and eVisitor retain ETA as this dataset's primary access class.",
    ],
    sourceIds: ["home-affairs-evisitor-651", "home-affairs-visitor-600-tourist"],
    application: {
      url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/evisitor-651",
      label: "Apply through the official eVisitor guidance",
      steps: [
        "Confirm that the citizenship and passport qualify for subclass 651.",
        "Apply online from outside Australia and attach the requested documents.",
        "Travel only after receiving written grant.",
      ],
    },
  },
  {
    id: "australia-ordinary-passport-visitor-visa-complement",
    title: "Other ordinary passports need an Australian visitor visa before travel",
    summary: "The listed ordinary-passport visitors need an appropriate Australian visa before travel; subclass 600 is the general tourist route, not a nationality-wide eVisa class.",
    status: "visa_required",
    destinationCodes: ["AU"],
    passportCodes: AUSTRALIA_VISITOR_VISA_REQUIRED_CODES,
    conditions: [
      "The cohort covers ordinary national passports for tourism, cruises, or visits to family and friends from outside Australia.",
      "Nationality alone does not establish one visa subclass for every case; business, medical, study, work, sponsorship, or another purpose can require a different route.",
      "Online application and a digitally linked grant do not turn subclass 600 into a nationality-wide eVisa in this taxonomy.",
      "Transit, crew, diplomatic, official, refugee, stateless, non-citizen, and other special-document routes remain outside this policy.",
      "Existing visas, residence or citizenship status, New Zealand family routes, health, character, security, and border decisions remain case-specific.",
    ],
    sourceIds: [
      "home-affairs-entering-australia",
      "australia-migration-act-visa-essential",
      "home-affairs-visitor-600-tourist",
      "home-affairs-transit-771",
      "home-affairs-new-zealand-family-461",
    ],
    application: {
      url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/visitor-600/tourist-stream-overseas",
      label: "Check the official subclass 600 Tourist stream",
      steps: [
        "Confirm the intended purpose and use Home Affairs guidance to identify the appropriate visa.",
        "Apply from outside Australia and provide the requested identity, travel, funds, health, and character information.",
        "Travel only after the appropriate visa has been granted and linked to the travel document.",
      ],
    },
  },
  {
    id: "japan-citizens-not-foreign-visa-applicants",
    title: "Japanese citizens are not foreign visa applicants",
    summary: "Japanese citizens use citizenship travel documents rather than a foreign visitor visa to enter Japan.",
    status: "citizenship",
    destinationCodes: ["JP"],
    passportCodes: ["JP"],
    conditions: [
      "This classification does not determine the document requirements for a particular route or carrier.",
      "It does not determine treatment of another passport held by a dual Japanese national.",
    ],
    sourceIds: ["mofa-japan-visa-faq", "mofa-japan-visa-general"],
  },
  {
    id: "japan-ordinary-passport-90-day-visa-exemption",
    title: "Listed ordinary passports are exempt for short stays",
    summary: "Japan's Ministry of Foreign Affairs lists these ordinary-passport nationalities for short-stay visa exemption.",
    status: "visa_free",
    destinationCodes: ["JP"],
    passportCodes: JAPAN_ORDINARY_90_DAY_VISA_EXEMPT_CODES,
    conditions: [
      "Landing permission is normally 90 days and does not permit remunerative activity.",
      "Austria, Germany, Ireland, Liechtenstein, Mexico, Switzerland, and the United Kingdom have arrangements allowing an extension up to six months.",
      "Transit, work, residence, and special travel-document treatment remain outside this ordinary short-stay policy.",
    ],
    sourceIds: ["mofa-japan-short-stay-exemptions"],
  },
  {
    id: "japan-brunei-30-day-visa-exemption",
    title: "Brunei ordinary passports are visa-exempt for 30 days",
    summary: "Japan's short-stay arrangement grants Brunei passport holders a 30-day landing period without a visa.",
    status: "visa_free",
    destinationCodes: ["JP"],
    passportCodes: ["BN"],
    conditions: ["The exemption does not establish work, residence, transit, or special-document treatment."],
    sourceIds: ["mofa-japan-short-stay-exemptions"],
  },
  {
    id: "japan-indonesia-registered-epassport-visa-exemption",
    title: "Registered Indonesian ePassports are visa-exempt",
    summary: "Indonesian nationals qualify only after registering an ICAO-compliant ePassport with a Japanese mission in Indonesia.",
    status: "visa_free",
    destinationCodes: ["JP"],
    passportCodes: ["ID"],
    effectiveFrom: "2014-12-01",
    conditions: [
      "The ICAO-compliant ePassport must be registered at a Japanese embassy, consulate-general, or consulate in Indonesia.",
      "Registration lasts three years or until the passport expires, whichever occurs first.",
      "The source does not establish visa-free access without the required registration.",
    ],
    sourceIds: ["mofa-japan-short-stay-exemptions"],
  },
  {
    id: "japan-malaysia-epassport-visa-exemption",
    title: "Malaysian ePassports are visa-exempt",
    summary: "Malaysia's short-stay exemption applies to ICAO-compliant ePassport holders.",
    status: "visa_free",
    destinationCodes: ["JP"],
    passportCodes: ["MY"],
    effectiveFrom: "2013-07-01",
    conditions: [
      "A traveller without the required ePassport is advised to obtain a visa and may otherwise be refused entry.",
      "The normal landing-permission period is 90 days.",
    ],
    sourceIds: ["mofa-japan-short-stay-exemptions"],
  },
  {
    id: "japan-thailand-epassport-15-day-visa-exemption",
    title: "Thai ePassports are visa-exempt for 15 days",
    summary: "Thailand's short-stay exemption applies to ICAO-compliant ePassport holders for a 15-day landing period.",
    status: "visa_free",
    destinationCodes: ["JP"],
    passportCodes: ["TH"],
    effectiveFrom: "2013-07-01",
    conditions: [
      "A traveller without the required ePassport must obtain a visa in advance and may otherwise be refused entry.",
      "The exemption does not establish work, residence, transit, or special-document treatment.",
    ],
    sourceIds: ["mofa-japan-short-stay-exemptions"],
  },
  {
    id: "japan-epassport-90-day-visa-exemption",
    title: "Listed ICAO-compliant ePassports are visa-exempt",
    summary: "Japan exempts these nationalities only when the traveller holds an ICAO-compliant ePassport.",
    status: "visa_free",
    destinationCodes: ["JP"],
    passportCodes: JAPAN_EPASSPORT_VISA_EXEMPT_CODES,
    conditions: [
      "The ePassport condition began on the nationality-specific dates published by the Ministry of Foreign Affairs.",
      "A traveller without the required ePassport must obtain a visa in advance and may otherwise be refused entry.",
      "The normal landing-permission period is 90 days.",
    ],
    sourceIds: ["mofa-japan-short-stay-exemptions"],
  },
  {
    id: "japan-mrp-90-day-visa-exemption",
    title: "Listed machine-readable passports are visa-exempt",
    summary: "Japan exempts Barbados, Lesotho, and Türkiye only with ICAO-compliant machine-readable passports.",
    status: "visa_free",
    destinationCodes: ["JP"],
    passportCodes: JAPAN_MRP_VISA_EXEMPT_CODES,
    conditions: [
      "The condition began in April 2010 for Barbados and Lesotho and April 2011 for Türkiye.",
      "A traveller without the required passport is advised to obtain a visa and may otherwise be refused entry.",
    ],
    sourceIds: ["mofa-japan-short-stay-exemptions"],
  },
  {
    id: "japan-taiwan-personal-id-visa-exemption",
    title: "Taiwan passports with a personal ID number are visa-exempt",
    summary: "Japan's Taiwan exemption is limited to passports containing the holder's personal identification number.",
    status: "visa_free",
    destinationCodes: ["JP"],
    passportCodes: ["TW"],
    conditions: [
      "The source does not establish the exemption for a Taiwan passport without a personal ID number.",
      "The normal landing-permission period is 90 days.",
    ],
    sourceIds: ["mofa-japan-short-stay-exemptions"],
  },
  {
    id: "japan-hong-kong-sar-or-bno-ror-visa-exemption",
    title: "Qualifying Hong Kong SAR and BN(O) passports are visa-exempt",
    summary: "The exemption covers HKSAR passports and BN(O) passports whose holders have right of residence in Hong Kong.",
    status: "visa_free",
    destinationCodes: ["JP"],
    passportCodes: ["HK"],
    conditions: [
      "The policy is limited to an HKSAR passport or a qualifying BN(O) passport with Hong Kong right of residence.",
      "The normal landing-permission period is 90 days.",
    ],
    sourceIds: ["mofa-japan-short-stay-exemptions", "japan-uk-embassy-visa-general"],
  },
  {
    id: "japan-macao-sar-passport-visa-exemption",
    title: "Macao SAR passports are visa-exempt",
    summary: "Japan's Macao exemption is limited to passports issued by the Macao Special Administrative Region.",
    status: "visa_free",
    destinationCodes: ["JP"],
    passportCodes: ["MO"],
    conditions: [
      "The source does not establish the exemption for another passport type held by a Macao citizen.",
      "The normal landing-permission period is 90 days.",
    ],
    sourceIds: ["mofa-japan-short-stay-exemptions"],
  },
  {
    id: "japan-qatar-registered-epassport-visa-exemption",
    title: "Registered Qatari ePassports are visa-exempt",
    summary: "Qatari nationals qualify only after registering an ICAO-compliant ePassport with a Japanese diplomatic mission.",
    status: "visa_free",
    destinationCodes: ["JP"],
    passportCodes: ["QA"],
    effectiveFrom: "2023-04-02",
    conditions: [
      "The ePassport must be registered at a Japanese embassy, consulate-general, or consulate.",
      "Registration lasts three years or until the passport expires, whichever occurs first.",
      "The source does not establish visa-free access without the required registration.",
    ],
    sourceIds: ["mofa-japan-short-stay-exemptions"],
  },
  {
    id: "japan-uruguay-recognized-ordinary-passport-visa-exemption",
    title: "Recognized Uruguayan ordinary passports are visa-exempt",
    summary: "Japan's exemption covers the recognized older Uruguayan passport version but not the newer version omitting place of birth.",
    status: "visa_free",
    destinationCodes: ["JP"],
    passportCodes: ["UY"],
    effectiveFrom: "2025-04-16",
    conditions: [
      "The newer ordinary passport version omitting place of birth is not recognized for travel to Japan.",
      "An older-version passport remains eligible even when issued after 16 April 2025.",
      "The normal landing-permission period is 90 days.",
    ],
    sourceIds: ["mofa-japan-short-stay-exemptions"],
  },
  {
    id: "japan-non-visa-exempt-ordinary-passports",
    title: "Other ordinary passports require a short-stay visa",
    summary: "Japan requires these non-exempt ordinary-passport nationalities to obtain a visa before a short visitor stay.",
    status: "visa_required",
    destinationCodes: ["JP"],
    passportCodes: JAPAN_VISA_REQUIRED_CODES,
    conditions: [
      "This classification covers short stays up to 90 days for tourism, business, or visits without remunerative activity.",
      "Japan's eVisa is a residence-, purpose-, travel-mode-, and sometimes agency-conditioned application route rather than universal nationality eligibility.",
      "Work, long stay, residence, transit, diplomatic, official, refugee, stateless, and special-document treatment remain outside this policy.",
    ],
    sourceIds: ["mofa-japan-visa-general", "japan-uk-embassy-visa-general", "mofa-japan-evisa-system"],
    application: {
      url: "https://www.evisa.mofa.go.jp/",
      label: "Check eligibility on the official JAPAN eVISA service",
      steps: [
        "Confirm that the traveller is not visa-exempt and meets a residence-based eVisa route.",
        "Apply on the official service or through an accredited agency where required.",
        "Display the issued online Visa issuance notice at departure; a screenshot or printout is not accepted.",
      ],
    },
  },
  {
    id: "new-zealand-citizens-entry-right",
    title: "New Zealand citizens have a statutory entry right",
    summary: "New Zealand citizenship access is distinct from a visitor visa or travel authority.",
    status: "citizenship",
    destinationCodes: ["NZ"],
    passportCodes: ["NZ"],
    conditions: [
      "This represents the citizenship entry right rather than visitor permission.",
      "It does not determine treatment of another passport used by a dual New Zealand citizen.",
    ],
    sourceIds: ["nz-immigration-act-2009"],
  },
  {
    id: "new-zealand-australian-citizens-no-nzeta",
    title: "Australian citizens do not need a visa or NZeTA",
    summary: "Australian citizens travelling on an Australian passport normally receive an Australian Resident Visa on arrival without an NZeTA.",
    status: "visa_free",
    destinationCodes: ["NZ"],
    passportCodes: ["AU"],
    conditions: [
      "The traveller must be an Australian citizen travelling on an Australian passport.",
      "Entry and character requirements still apply.",
      "Australian permanent residence without Australian citizenship is a separate status-based NZeTA class.",
    ],
    sourceIds: ["nz-immigration-nzeta-guidance", "nz-immigration-visa-waiver-visitor-visa", "nz-immigration-visa-regulations-2010"],
  },
  {
    id: "new-zealand-standard-visa-waiver-traveller-nzeta",
    title: "Listed visa-waiver passports require an NZeTA",
    summary: "These passport holders can travel without applying for a visitor visa first but must obtain an NZeTA before travel.",
    status: "eta",
    destinationCodes: ["NZ"],
    passportCodes: NEW_ZEALAND_STANDARD_NZETA_CODES,
    conditions: [
      "Visitor permission is normally limited to three months and excludes medical consultation or treatment.",
      "The NZeTA must be linked to the passport used for travel and is generally valid for multiple trips over two years.",
      "The traveller applies for a Visa Waiver Visitor Visa and entry permission on arrival; approval is not guaranteed.",
      "Health, character, genuine-visitor, onward-travel, funds, and passport-validity requirements apply.",
    ],
    sourceIds: [
      "nz-immigration-visa-waiver-countries",
      "nz-immigration-nzeta-guidance",
      "nz-nzeta-request-portal",
      "nz-immigration-visa-waiver-visitor-visa",
      "nz-immigration-visa-regulations-2010",
    ],
    application: {
      url: "https://nzeta.immigration.govt.nz/",
      label: "Request an NZeTA on the official service",
      processingTime: "Immigration New Zealand says to allow 72 hours.",
      steps: [
        "Confirm that the passport and visitor purpose meet the visa-waiver conditions.",
        "Request an NZeTA using the same passport that will be used for travel.",
        "Carry onward-travel and funds evidence and complete the New Zealand Traveller Declaration.",
      ],
    },
  },
  {
    id: "new-zealand-conditioned-visa-waiver-traveller-nzeta",
    title: "Document-qualified visa-waiver passports require an NZeTA",
    summary: "These nationality codes qualify only with the citizenship, residence, passport-issue, or British-status condition stated by New Zealand.",
    status: "eta",
    destinationCodes: ["NZ"],
    passportCodes: NEW_ZEALAND_CONDITIONED_NZETA_CODES,
    conditions: [
      "Greece requires a passport issued on or after 1 January 2006; Portugal requires permanent right to live in Portugal.",
      "Hong Kong, Macao, and Taiwan require the stated residence and SAR or Taiwan passport conditions.",
      "The United Kingdom class requires qualifying British status and permanent right to reside in the United Kingdom; stays may be up to six months.",
      "Estonia, Latvia, and Lithuania apply to citizens, and all classes require an NZeTA before travel.",
    ],
    sourceIds: [
      "nz-immigration-visa-waiver-countries",
      "nz-immigration-nzeta-guidance",
      "nz-nzeta-request-portal",
      "nz-immigration-visa-waiver-visitor-visa",
      "nz-immigration-visa-regulations-2010",
    ],
    application: {
      url: "https://nzeta.immigration.govt.nz/",
      label: "Request an NZeTA on the official service",
      processingTime: "Immigration New Zealand says to allow 72 hours.",
      steps: [
        "Confirm the nationality-specific residence, status, or passport-issue condition.",
        "Request an NZeTA using the qualifying passport before travel.",
        "Carry any evidence of residence or status that the published condition requires.",
      ],
    },
  },
  {
    id: "new-zealand-general-ordinary-visitor-visa-required",
    title: "Other ordinary passports require a New Zealand visitor visa",
    summary: "These passport holders need a visitor visa before travel unless a narrow status-, mode-, or itinerary-based exception applies.",
    status: "visa_required",
    destinationCodes: ["NZ"],
    passportCodes: NEW_ZEALAND_VISITOR_VISA_REQUIRED_CODES,
    conditions: [
      "This ordinary visitor class excludes diplomatic, official, refugee, stateless, crew, and other special travel documents.",
      "Some China and Pacific passport holders have a tightly conditioned NZeTA route only when travelling from Australia with an eligible Australian visa.",
      "Cruise and cargo passengers and current individual or temporary waivers are separate conditional cases.",
    ],
    sourceIds: ["nz-immigration-act-2009", "nz-immigration-visa-regulations-2010", "nz-immigration-nzeta-guidance"],
  },
  {
    id: "new-zealand-china-pacific-australia-conditional-nzeta",
    title: "Some visa-required passports have a conditional Australia-to-New Zealand NZeTA route",
    summary: "These passport holders remain visitor-visa-required unless travelling from Australia with a qualifying current Australian visa and NZeTA.",
    status: "visa_required",
    destinationCodes: ["NZ"],
    passportCodes: NEW_ZEALAND_AUSTRALIA_CONDITIONAL_NZETA_CODES,
    conditions: [
      "Travel must be from Australia on the listed passport with an eligible Australian visa valid at check-in.",
      "The New Zealand visit must be no longer than three months and cannot include medical consultation or treatment.",
      "The traveller needs an NZeTA before travel; if any condition is unmet, a Visitor Visa is required.",
    ],
    sourceIds: ["nz-immigration-nzeta-guidance", "nz-nzeta-request-portal", "nz-immigration-visa-waiver-visitor-visa", "nz-immigration-visa-regulations-2010"],
    application: {
      url: "https://nzeta.immigration.govt.nz/",
      label: "Check the conditional route and request an NZeTA",
      processingTime: "Immigration New Zealand says to allow 72 hours.",
      steps: [
        "Confirm travel from Australia and a qualifying Australian visa valid at check-in.",
        "Request an NZeTA using the same listed passport.",
        "Apply for a Visitor Visa instead if any condition is not met.",
      ],
    },
  },
  {
    id: "south-korea-citizens-korean-passport-entry",
    title: "Korean nationals enter with a Korean passport",
    summary: "A person with Korean nationality uses a Korean passport to enter and leave Korea and does not need K-ETA on that passport.",
    status: "citizenship",
    destinationCodes: ["KR"],
    passportCodes: ["KR"],
    conditions: [
      "This does not determine carrier requirements or treatment of a non-Korean passport held by a dual national.",
    ],
    sourceIds: ["immigration-dual-national-korean-passport"],
  },
  {
    id: "south-korea-keta-temporary-exemption-90-day",
    title: "Temporary K-ETA exemption with a 90-day stay rule",
    summary: "The listed passports are temporarily exempt from K-ETA through 31 December 2026 and have a 90-day short-stay rule.",
    status: "visa_free",
    destinationCodes: ["KR"],
    passportCodes: SOUTH_KOREA_TEMPORARY_KETA_EXEMPT_90_DAY_CODES,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    conditions: [
      "The exemption ends on 31 December 2026 (KST) unless Korea extends it.",
      "A traveller may still apply voluntarily for K-ETA to receive its stated arrival-card benefit, for the fee.",
      "GB represents the UK British Citizen entry, not every British nationality document.",
      ...SOUTH_KOREA_KETA_COMMON_CONDITIONS,
    ],
    sourceIds: ["keta-eligible-countries", "keta-temp-extension-2026", "mofa-swiss-keta-temp-list"],
  },
  {
    id: "south-korea-keta-temporary-exemption-three-month",
    title: "Temporary K-ETA exemption with a three-month stay rule",
    summary: "The listed passports are temporarily exempt from K-ETA through 31 December 2026 and have a three-month short-stay rule.",
    status: "visa_free",
    destinationCodes: ["KR"],
    passportCodes: SOUTH_KOREA_TEMPORARY_KETA_EXEMPT_THREE_MONTH_CODES,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    conditions: [
      "The exemption ends on 31 December 2026 (KST) unless Korea extends it.",
      "A traveller may still apply voluntarily for K-ETA to receive its stated arrival-card benefit, for the fee.",
      ...SOUTH_KOREA_KETA_COMMON_CONDITIONS,
    ],
    sourceIds: ["keta-eligible-countries", "keta-temp-extension-2026", "mofa-swiss-keta-temp-list"],
  },
  {
    id: "south-korea-keta-temporary-exemption-canada",
    title: "Canada's temporary K-ETA exemption",
    summary: "Canadian passport holders are temporarily exempt from K-ETA through 31 December 2026 and have a six-month stay rule.",
    status: "visa_free",
    destinationCodes: ["KR"],
    passportCodes: ["CA"],
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    conditions: [
      "The exemption ends on 31 December 2026 (KST) unless Korea extends it.",
      "A traveller may still apply voluntarily for K-ETA to receive its stated arrival-card benefit, for the fee.",
      ...SOUTH_KOREA_KETA_COMMON_CONDITIONS,
    ],
    sourceIds: ["keta-eligible-countries", "keta-temp-extension-2026", "mofa-swiss-keta-temp-list"],
  },
  {
    id: "south-korea-keta-eligible-30-day",
    title: "K-ETA eligible passports with a 30-day stay rule",
    summary: "The listed passports use K-ETA for qualifying visa-free short entry, with a 30-day stay rule.",
    status: "eta",
    destinationCodes: ["KR"],
    passportCodes: SOUTH_KOREA_KETA_30_DAY_CODES,
    conditions: ["The live eligibility table states a 30-day stay rule.", ...SOUTH_KOREA_KETA_COMMON_CONDITIONS],
    sourceIds: ["keta-eligible-countries", "keta-application-guide", "keta-evisa-limited-status"],
    application: SOUTH_KOREA_KETA_APPLICATION,
  },
  {
    id: "south-korea-keta-eligible-90-day",
    title: "K-ETA eligible passports with a 90-day stay rule",
    summary: "The listed passports use K-ETA for qualifying visa-free short entry, with a 90-day stay rule.",
    status: "eta",
    destinationCodes: ["KR"],
    passportCodes: SOUTH_KOREA_KETA_90_DAY_CODES,
    conditions: ["The live eligibility table states a 90-day stay rule.", ...SOUTH_KOREA_KETA_COMMON_CONDITIONS],
    sourceIds: ["keta-eligible-countries", "keta-application-guide", "keta-evisa-limited-status"],
    application: SOUTH_KOREA_KETA_APPLICATION,
  },
  {
    id: "south-korea-keta-eligible-three-month",
    title: "K-ETA eligible passports with a three-month stay rule",
    summary: "The listed passports use K-ETA for qualifying visa-free short entry, with a three-month stay rule.",
    status: "eta",
    destinationCodes: ["KR"],
    passportCodes: SOUTH_KOREA_KETA_THREE_MONTH_CODES,
    conditions: ["The live eligibility table states a three-month stay rule.", ...SOUTH_KOREA_KETA_COMMON_CONDITIONS],
    sourceIds: ["keta-eligible-countries", "keta-application-guide", "keta-evisa-limited-status"],
    application: SOUTH_KOREA_KETA_APPLICATION,
  },
  ...([
    ["KZ", "30 days in a row, not exceeding 60 days within 180 days"],
    ["LS", "60 days"],
    ["PT", "90 days in a row, not exceeding 90 days within 180 days"],
    ["RU", "60 days in a row, not exceeding 90 days within 180 days"],
    ["SM", "30 days"],
  ] as const).map(([passportCode, stayRule]) => ({
    id: `south-korea-keta-${passportCode.toLowerCase()}-stay-rule`,
    title: `${passportCode} passport: K-ETA with a specific stay rule`,
    summary: `This passport uses K-ETA for qualifying visa-free short entry; the live table states ${stayRule}.`,
    status: "eta" as const,
    destinationCodes: ["KR"],
    passportCodes: [passportCode],
    conditions: [`The live eligibility table states ${stayRule}.`, ...SOUTH_KOREA_KETA_COMMON_CONDITIONS],
    sourceIds: ["keta-eligible-countries", "keta-application-guide", "keta-evisa-limited-status"],
    application: SOUTH_KOREA_KETA_APPLICATION,
  })),
  {
    id: "israel-citizen-ordinary-passport-entry",
    title: "Israeli citizens do not use ETA-IL",
    summary: "An Israeli passport represents citizenship rather than a visitor-visa or ETA route.",
    status: "citizenship",
    destinationCodes: ["IL"],
    passportCodes: ["IL"],
    conditions: [
      "Permanent residents with an Israeli identity number and Israeli dual-document situations are separate status-specific cases.",
      "This does not determine treatment of a non-citizen document.",
    ],
    sourceIds: ["israel-mfa-eta-il-approval"],
  },
  {
    id: "israel-eta-il-visa-exempt-ordinary-passports",
    title: "Visa-exempt ordinary passports require ETA-IL",
    summary: "The listed visa-exempt ordinary national passports require ETA-IL for qualifying visitor travel to Israel.",
    status: "eta",
    destinationCodes: ["IL"],
    passportCodes: ISRAEL_ETA_IL_ORDINARY_PASSPORT_CODES,
    effectiveFrom: "2025-01-01",
    conditions: [
      "The cohort is limited to regular national passports and does not cover diplomatic, official, service, refugee, stateless, identity, or other travel documents.",
      "ETA-IL covers visitor stays of up to 90 days and is valid for up to two years or until the passport expires, whichever comes first.",
      "Citizens, qualifying permanent residents, official missions, some crew, and specified dual-document cases have separate rules.",
      "ETA-IL does not guarantee admission; immigration officers make the entry decision after security and admissibility checks.",
    ],
    sourceIds: ["israel-pia-entry-country-data", "israel-mfa-tourist-visa-country-table", "israel-mfa-eta-il-approval", "israel-mfa-eta-security-admission"],
    application: {
      url: "https://israel-entry.piba.gov.il/",
      label: "Apply on the official ETA-IL service",
      processingTime: "Official guidance says a response is sent within 72 hours and there is no express option.",
      steps: [
        "Confirm that the regular national passport is visa-exempt and eligible for ETA-IL.",
        "Apply on the official Population and Immigration Authority service before travel.",
        "Travel with the same passport and retain the approval for border inspection.",
      ],
    },
  },
  {
    id: "israel-visitor-visa-required-ordinary-passports",
    title: "Listed ordinary passports require an Israeli visitor visa",
    summary: "The listed current regular national-passport rows require a visitor visa for ordinary short visitor travel to Israel.",
    status: "visa_required",
    destinationCodes: ["IL"],
    passportCodes: ISRAEL_VISITOR_VISA_REQUIRED_ORDINARY_PASSPORT_CODES,
    conditions: [
      "This cohort does not cover diplomatic, official, service, refugee, stateless, identity, or other special travel documents.",
      "Applications and admission remain individually assessed; security clearance or further documents can be required.",
      "The eVisa-B2 pilot is residence-conditioned for Indian and Sri Lankan passport holders in India and Sri Lanka and is not a universal eVisa reclassification.",
      "Work, residence, transit, group-tour, Palestinian-document, prior-history, and special border rules remain outside this visitor classification.",
    ],
    sourceIds: ["israel-pia-entry-country-data", "israel-mfa-tourist-visa-country-table", "israel-pia-tourist-b2-service", "israel-mfa-evisa-pilot-india"],
    application: {
      url: "https://www.gov.il/en/service/request_for_tourist_visa_b2",
      label: "Follow the official B/2 visitor-visa instructions",
      steps: [
        "Review the national-passport rule and the relevant Israeli mission's requirements.",
        "Prepare the B/2 application and supporting documents requested for the individual case.",
        "Submit through the relevant Israeli mission or Population and Immigration Authority route.",
      ],
    },
  },
  {
    id: "singapore-citizens-right-of-entry",
    title: "Singapore citizens have a statutory right of entry",
    summary: "Singapore citizenship access is distinct from a visa or visitor pass for non-citizens.",
    status: "citizenship",
    destinationCodes: ["SG"],
    passportCodes: ["SG"],
    conditions: [
      "The Immigration Act entitles a Singapore citizen to enter without obtaining a permit or pass under the Act.",
      "This does not determine treatment of a foreign passport held by a dual Singapore citizen.",
      "The SG Arrival Card is an arrival and health declaration rather than a visa or ETA.",
    ],
    sourceIds: ["sso-immigration-act-1959", "ica-entering-singapore", "ica-sg-arrival-card"],
  },
  {
    id: "singapore-visa-required-ordinary-passport-evisa-cohort",
    title: "Listed ordinary passports require a Singapore eVisa",
    summary: "ICA requires these ordinary-passport holders to obtain prior entry-visa approval, issued electronically through Singapore's visa process.",
    status: "evisa",
    destinationCodes: ["SG"],
    passportCodes: SINGAPORE_EVISA_CODES,
    conditions: [
      "The policy covers ordinary nationality passports and does not flatten diplomatic, official, refugee, alien, temporary, identity, or travel-permit rules.",
      "Applications use a qualified Singapore local contact, an ICA partner, a Singapore mission, or its authorised visa agent; ICA does not accept counter applications.",
      "Some CIS, Georgian, Indian, Turkmen, Ukrainian, and special PRC document holders may qualify for a tightly conditioned 96-hour transit facility.",
      "A visa is pre-entry permission and does not guarantee admission.",
      ...SINGAPORE_COMMON_VISITOR_CONDITIONS,
    ],
    sourceIds: ["ica-visa-requirements", "ica-entering-singapore", "mfa-check-singapore-visa", "ica-visa-free-transit-facility", "ica-sg-arrival-card"],
    application: {
      url: "https://eservices.ica.gov.sg/esvclandingpage/save",
      label: "Follow ICA's official SAVE visa procedure",
      processingTime: "ICA states three working days excluding the submission day; some cases take longer.",
      steps: [
        "Confirm that the ordinary travel document is in Singapore's visa-required list.",
        "Use a qualified local contact, ICA partner, mission, or authorised agent to submit the application.",
        "Travel only after approval and complete the SG Arrival Card separately before arrival.",
      ],
    },
  },
  {
    id: "singapore-unlisted-ordinary-national-passports-visa-exemption",
    title: "Unlisted ordinary national passports are visa-exempt for short visits",
    summary: "MFA's current operational guidance states that travel documents issued by countries or regions outside Singapore's visa-required list do not require a visa.",
    status: "visa_free",
    destinationCodes: ["SG"],
    passportCodes: SINGAPORE_VISA_FREE_COMPLEMENT_CODES,
    conditions: [
      "This classification is limited to ordinary national passports represented by the listed country codes; refugee, alien, temporary, identity, laissez-passer, and other non-regular travel documents have separate rules.",
      "The legal mechanism is a passport from a country approved under Immigration Act section 9B(2); the normalized cohort combines ICA's current visa-required list with MFA's explicit statement about passports not on that list.",
      "The reviewed sources establish no pre-travel ETA for this cohort.",
      "Visa Free Transit Facility rules are separate and do not determine this ordinary short-visit classification.",
      "This visitor classification does not authorize residence, employment, professional activity, or paid work.",
      ...SINGAPORE_COMMON_VISITOR_CONDITIONS,
    ],
    sourceIds: [
      "sso-immigration-act-1959",
      "sso-immigration-exemption-visa-order-2026",
      "ica-visa-requirements",
      "ica-entering-singapore",
      "mfa-canberra-visa-information",
      "ica-sg-arrival-card",
      "ica-visa-free-transit-facility",
    ],
  },
  {
    id: "singapore-prc-ordinary-passports-30-day-visa-exemption",
    title: "PRC ordinary passports are visa-exempt for up to 30 days",
    summary: "Ordinary passports issued by the People's Republic of China qualify for Singapore's 30-day visitor exemption.",
    status: "visa_free",
    destinationCodes: ["SG"],
    passportCodes: ["CN"],
    conditions: [
      "The exemption does not cover a PRC Travel Document, HKSAR Document of Identity, or Macao SAR Travel Permit.",
      ...SINGAPORE_COMMON_VISITOR_CONDITIONS,
    ],
    sourceIds: ["mfa-beijing-visa-information", "ica-sg-arrival-card"],
  },
  {
    id: "singapore-hksar-and-macao-sar-passports-30-day-visa-exemption",
    title: "Hong Kong and Macao SAR passports are visa-exempt for up to 30 days",
    summary: "HKSAR and Macao SAR passport holders can make qualifying business or social visits without a visa.",
    status: "visa_free",
    destinationCodes: ["SG"],
    passportCodes: ["HK", "MO"],
    conditions: [
      "HKSAR Documents of Identity and Macao SAR Travel Permits are distinct visa-required documents.",
      ...SINGAPORE_COMMON_VISITOR_CONDITIONS,
    ],
    sourceIds: ["mfa-hong-kong-visa-information", "ica-visa-requirements", "ica-sg-arrival-card"],
  },
  {
    id: "singapore-taiwan-ordinary-passports-30-day-visa-exemption",
    title: "Taiwan passports are visa-exempt for up to 30 days",
    summary: "Taiwan passport holders can make qualifying business or social visits without a visa.",
    status: "visa_free",
    destinationCodes: ["SG"],
    passportCodes: ["TW"],
    conditions: SINGAPORE_COMMON_VISITOR_CONDITIONS,
    sourceIds: ["mfa-taipei-visa-information", "ica-sg-arrival-card"],
  },
  {
    id: "singapore-korean-passports-90-day-visa-exemption",
    title: "South Korean passports are visa-exempt for up to 90 days",
    summary: "South Korean passport holders can make qualifying business or social visits without a visa.",
    status: "visa_free",
    destinationCodes: ["SG"],
    passportCodes: ["KR"],
    conditions: [
      "The exemption covers business meetings and social visits including tourism, not work or residence.",
      ...SINGAPORE_COMMON_VISITOR_CONDITIONS,
    ],
    sourceIds: ["mfa-seoul-visa-information", "ica-sg-arrival-card"],
  },
  {
    id: "singapore-uae-passports-visa-exemption",
    title: "UAE ordinary passports are visa-exempt",
    summary: "United Arab Emirates passport holders can make qualifying business or social visits without a visa.",
    status: "visa_free",
    destinationCodes: ["SG"],
    passportCodes: ["AE"],
    conditions: [
      "A temporary passport issued by the UAE remains visa-required.",
      "The official source does not state a fixed visitor duration.",
      ...SINGAPORE_COMMON_VISITOR_CONDITIONS,
    ],
    sourceIds: ["mfa-dubai-visa-information", "ica-visa-requirements", "ica-sg-arrival-card"],
  },
  {
    id: "singapore-australian-passports-visa-exemption",
    title: "Australian passports are visa-exempt",
    summary: "Australian passport holders can make qualifying business or social visits without a visa.",
    status: "visa_free",
    destinationCodes: ["SG"],
    passportCodes: ["AU"],
    conditions: [
      "Non-conventional travel documents are not covered by this ordinary-passport policy.",
      "The official source does not state a fixed visitor duration.",
      ...SINGAPORE_COMMON_VISITOR_CONDITIONS,
    ],
    sourceIds: ["mfa-canberra-visa-information", "ica-sg-arrival-card"],
  },
  {
    id: "singapore-new-zealand-passports-visa-exemption",
    title: "New Zealand passports are visa-exempt",
    summary: "New Zealand passport holders can make qualifying business or social visits without a visa.",
    status: "visa_free",
    destinationCodes: ["SG"],
    passportCodes: ["NZ"],
    conditions: [
      "Refugee, alien, and other non-regular travel documents are not covered.",
      "The official source does not state a fixed visitor duration.",
      ...SINGAPORE_COMMON_VISITOR_CONDITIONS,
    ],
    sourceIds: ["mfa-wellington-visa-information", "ica-sg-arrival-card"],
  },
  {
    id: "singapore-united-states-passports-visa-exemption",
    title: "United States passports are visa-exempt",
    summary: "United States passport holders can make qualifying business or social visits without a visa.",
    status: "visa_free",
    destinationCodes: ["SG"],
    passportCodes: ["US"],
    conditions: [
      "The official source does not state a fixed visitor duration.",
      ...SINGAPORE_COMMON_VISITOR_CONDITIONS,
    ],
    sourceIds: ["mfa-washington-visa-entry", "ica-sg-arrival-card"],
  },
  {
    id: "singapore-swiss-passports-visa-exemption",
    title: "Swiss passports are visa-exempt",
    summary: "Swiss nationals can enter Singapore without a visa under the reviewed ordinary-passport rule.",
    status: "visa_free",
    destinationCodes: ["SG"],
    passportCodes: ["CH"],
    conditions: [
      "The official source does not state a fixed visitor duration or broader purpose.",
      "Non-regular travel documents must be checked with Singapore's consular section.",
      ...SINGAPORE_COMMON_VISITOR_CONDITIONS,
    ],
    sourceIds: ["mfa-geneva-visa-information", "ica-sg-arrival-card"],
  },
  {
    id: "taiwan-roc-nationality-and-nwhr-entry-scope",
    title: "ROC nationals use citizenship and nationality-specific entry rules",
    summary: "ROC nationals are outside Taiwan's foreign-passport visa scheme, while nationals without household registration can be subject to separate entry-permit conditions.",
    status: "citizenship",
    destinationCodes: ["TW"],
    passportCodes: ["TW"],
    conditions: [
      "The foreign-national visa-exemption programme does not determine access for ROC nationals or people not regarded as foreigners under ROC law.",
      "Nationals without household registration have separate biometric-passport, temporary-entry-permit, onward-travel, residence, conscription, and prior-history rules.",
    ],
    sourceIds: ["boca-taiwan-visa-exempt-entry", "nia-taiwan-nwhr-visiting", "nia-taiwan-arrival-card"],
  },
  {
    id: "taiwan-ordinary-passport-90-day-visa-exemption",
    title: "Listed ordinary passports have up to 90 days' visa-exempt access to Taiwan",
    summary: "BOCA lists these nationalities for visa-exempt ordinary short visits of up to 90 days.",
    status: "visa_free",
    destinationCodes: ["TW"],
    passportCodes: TAIWAN_90_DAY_VISA_EXEMPT_CODES,
    conditions: [
      "This ordinary-passport classification does not establish emergency, temporary, refugee, stateless, residence, transit, work, diplomatic, official, service, or other special-document treatment.",
      "A passport normally needs at least six months' validity, plus return or onward travel; United States and Japanese passports need validity for the intended stay.",
      "Only United Kingdom passports with British Citizen status qualify. BOCA also states nationality, place-of-birth, and passport-specific conditions for Eswatini, Honduras, the Marshall Islands, North Macedonia, Tuvalu, and certain other passports.",
      "The stay normally cannot be extended or converted, does not authorize permit-required activity, and remains subject to immigration admissibility and the Taiwan Arrival Card.",
    ],
    sourceIds: ["boca-taiwan-visa-exempt-entry", "boca-taiwan-visa-enforcement-rules", "nia-taiwan-arrival-card", "nia-taiwan-entry-bans"],
  },
  {
    id: "taiwan-ordinary-passport-30-day-visa-exemption",
    title: "Listed ordinary passports have up to 30 days' visa-exempt access to Taiwan",
    summary: "BOCA lists these nationalities for visa-exempt ordinary short visits of up to 30 days.",
    status: "visa_free",
    destinationCodes: ["TW"],
    passportCodes: TAIWAN_30_DAY_VISA_EXEMPT_CODES,
    conditions: [
      "This classification concerns formal ordinary passports rather than emergency, temporary, refugee, residence, diplomatic, official, service, or other special documents.",
      "BOCA states additional place-of-birth conditions for Belize, Saint Kitts and Nevis, and Saint Lucia, and excludes Dominican diplomatic and official or service passports.",
      "Passport validity, onward travel, admissibility, non-conversion, purpose, departure, and Taiwan Arrival Card rules remain applicable.",
    ],
    sourceIds: ["boca-taiwan-visa-exempt-entry", "boca-taiwan-visa-enforcement-rules", "nia-taiwan-arrival-card", "nia-taiwan-entry-bans"],
  },
  {
    id: "taiwan-oman-ordinary-passport-14-day-visa-exemption",
    title: "Omani ordinary passports have up to 14 days' visa-exempt access to Taiwan",
    summary: "BOCA lists Omani nationals for visa-exempt ordinary short visits of up to 14 days and separately permits an eVisa application for a longer visit.",
    status: "visa_free",
    destinationCodes: ["TW"],
    passportCodes: ["OM"],
    conditions: [
      "Normal passport-validity, onward-travel, admissibility, departure, non-conversion, purpose, and Taiwan Arrival Card rules apply.",
      "The optional eVisa route for a planned stay longer than 14 days does not change the canonical visa-free status for a qualifying ordinary short visit.",
    ],
    sourceIds: ["boca-taiwan-visa-exempt-entry", "boca-taiwan-evisa-portal", "nia-taiwan-arrival-card", "nia-taiwan-entry-bans"],
  },
  {
    id: "taiwan-thailand-brunei-philippines-ordinary-passport-14-day-visa-exemption",
    title: "Thailand, Brunei, and Philippines ordinary passports have a temporary 14-day visa exemption",
    summary: "BOCA's current trial permits qualifying ordinary-passport short visits of up to 14 days through 31 July 2027.",
    status: "visa_free",
    destinationCodes: ["TW"],
    passportCodes: TAIWAN_TRIAL_14_DAY_VISA_EXEMPT_CODES,
    effectiveTo: "2027-07-31",
    conditions: [
      "The trial excludes diplomatic and official or service passports; a Brunei Certificate of Identity is a separate document-specific exception.",
      "Visitors need the stated accommodation, host or sponsor, and funds evidence; crew or service personnel reporting for duty are ineligible.",
      "Passport-validity, onward-travel, admissibility, departure, non-conversion, purpose, and Taiwan Arrival Card rules remain applicable.",
    ],
    sourceIds: ["boca-taiwan-visa-exempt-entry", "boca-taiwan-visa-enforcement-rules", "nia-taiwan-arrival-card", "nia-taiwan-entry-bans"],
  },
  {
    id: "taiwan-hong-kong-macao-permanent-resident-online-entry-permit",
    title: "Qualifying Hong Kong and Macao permanent residents use an online entry permit",
    summary: "NIA provides an advance online entry-and-exit permit route for qualifying Hong Kong and Macao permanent residents.",
    status: "eta",
    destinationCodes: ["TW"],
    passportCodes: ["HK", "MO"],
    conditions: [
      "The ETA label normalizes an advance online permit workflow; it is not established by the passport code alone and requires the matching permanent-resident status and documents.",
      "A person born in Mainland China must supply the additional status documentation stated by NIA.",
      "This does not establish British National Overseas, Portuguese-Macao, employment, family, residence, or other permit treatment.",
    ],
    sourceIds: ["nia-taiwan-hk-macao-online-permit", "nia-taiwan-arrival-card"],
  },
  {
    id: "taiwan-nationality-wide-evisa-ordinary-passport-scope",
    title: "Named nationalities have a current Taiwan eVisa route",
    summary: "BOCA lists these nationalities for an eVisa route, subject to the stated passport, eligibility, purpose, review, and admission conditions.",
    status: "evisa",
    destinationCodes: ["TW"],
    passportCodes: TAIWAN_EVISA_CODES.filter((code) => !["AM", "KZ", "RU", "UZ"].includes(code)),
    conditions: [
      "This classification is limited to BOCA's named nationality list and ordinary passports. Invitation, event, tour-group, and business-recommendation routes do not create nationality-wide access for other passport codes.",
      "Colombian nationals need BOCA's stated qualifying Schengen or United States visa or residence document; Turkish eligibility is subject to rolling reciprocity.",
      "The route covers tourism, business, visiting relatives, conferences, and sport—not employment, study, family residence, or language study.",
      "An eVisa is normally valid for three months, single-entry, and up to 30 days; approval does not guarantee admission.",
    ],
    sourceIds: ["boca-taiwan-evisa-portal", "boca-taiwan-visa-exempt-entry", "nia-taiwan-arrival-card", "nia-taiwan-entry-bans"],
    application: {
      url: "https://visawebapp.boca.gov.tw/BOCA_EVISA/MRV04FORM.do",
      label: "Use BOCA's official eVisa portal",
      steps: [
        "Confirm the nationality-specific eligibility and traveller-specific criteria.",
        "Submit the online application, payment, and any additional documents BOCA requests.",
        "Print the approved eVisa and present it for immigration verification on arrival.",
      ],
    },
  },
  {
    id: "taiwan-armenia-kazakhstan-uzbekistan-conditioned-evisa-2026-2027",
    title: "Armenia, Kazakhstan, and Uzbekistan have a temporary document-conditioned eVisa route",
    summary: "From 31 March 2026 through 31 March 2027, BOCA permits an eVisa application with the stated qualifying Schengen or United States document.",
    status: "evisa",
    destinationCodes: ["TW"],
    passportCodes: ["AM", "KZ", "UZ"],
    effectiveFrom: "2026-03-31",
    effectiveTo: "2027-03-31",
    conditions: [
      "The traveller needs BOCA's stated qualifying Schengen or United States visa or residence certificate; an Ecode route for a central-government invitation is separate.",
      "Ordinary-passport validity, visitor purpose, application, printing, immigration review, non-extension, and non-conversion conditions apply.",
    ],
    sourceIds: ["boca-taiwan-evisa-portal", "nia-taiwan-arrival-card", "nia-taiwan-entry-bans"],
    application: {
      url: "https://visawebapp.boca.gov.tw/BOCA_EVISA/MRV04FORM.do",
      label: "Use BOCA's official eVisa portal",
      steps: [
        "Confirm the qualifying travel-document condition and temporary programme dates.",
        "Submit the online application, payment, and any additional documents BOCA requests.",
        "Print the approved eVisa and present it for immigration verification on arrival.",
      ],
    },
  },
  {
    id: "taiwan-russian-ordinary-passport-evisa-2026-2027",
    title: "Russian ordinary passports have a temporary Taiwan eVisa route",
    summary: "BOCA permits Russian ordinary-passport holders to apply for an eVisa from 7 July 2026 through 6 July 2027.",
    status: "evisa",
    destinationCodes: ["TW"],
    passportCodes: ["RU"],
    effectiveFrom: "2026-07-07",
    effectiveTo: "2027-07-06",
    conditions: [
      "This temporary route is limited to ordinary passports and BOCA's visitor purposes and application conditions.",
      "An issued eVisa is single-entry for up to 30 days, is not extendable or convertible, and does not guarantee admission.",
    ],
    sourceIds: ["boca-taiwan-evisa-portal", "nia-taiwan-arrival-card", "nia-taiwan-entry-bans"],
    application: {
      url: "https://visawebapp.boca.gov.tw/BOCA_EVISA/MRV04FORM.do",
      label: "Use BOCA's official eVisa portal",
      steps: [
        "Confirm the passport and temporary programme dates.",
        "Submit the online application, payment, and any additional documents BOCA requests.",
        "Print the approved eVisa and present it for immigration verification on arrival.",
      ],
    },
  },
  {
    id: "taiwan-ordinary-foreign-passport-visitor-visa-complement",
    title: "Other directly modelled ordinary foreign passports require a Taiwan visitor visa",
    summary: "These ordinary foreign passports are outside BOCA's current exemption and nationality-wide eVisa lists, so Taiwan's Visa Statute requires a valid visa.",
    status: "visa_required",
    destinationCodes: ["TW"],
    passportCodes: TAIWAN_VISITOR_VISA_REQUIRED_CODES,
    conditions: [
      "The default applies to a foreign passport or travel document recognized or accepted by ROC authorities; it does not establish stateless, refugee, emergency, temporary, diplomatic, official, service, residence, or other special-document treatment.",
      "A short visit generally uses a visitor visa; its validity, entries, permitted stay, and documents depend on nationality, purpose, passport type, and individual circumstances.",
      "Purpose-specific invitation, tour, event, and business eVisa routes are not treated as nationality-wide eVisa access.",
      "MOFA and NIA retain document, security, public-order, purpose, support, health, criminal-history, and admission review.",
    ],
    sourceIds: ["boca-taiwan-visa-statute", "boca-taiwan-visa-enforcement-rules", "boca-taiwan-evisa-portal", "nia-taiwan-arrival-card", "nia-taiwan-entry-bans"],
  },
  {
    id: "ireland-citizens-entry-scope",
    title: "Irish citizens use citizenship access",
    summary: "Irish citizens are outside the non-national visitor-permission and visa framework modelled for foreign passports.",
    status: "citizenship",
    destinationCodes: ["IE"],
    passportCodes: ["IE"],
    conditions: [
      "This records citizenship rather than a visa exemption or permission for a non-national.",
      "It does not determine treatment of another passport used by a dual Irish citizen.",
    ],
    sourceIds: ["ireland-immigration-act-2004-section-4"],
  },
  {
    id: "ireland-eu-citizens-free-movement-entry",
    title: "EU citizens have free-movement entry to Ireland",
    summary: "Citizens of these European Union states can enter Ireland without a visa under the free-movement framework.",
    status: "visa_free",
    destinationCodes: ["IE"],
    passportCodes: IRELAND_EU_FREE_MOVEMENT_CODES,
    conditions: [
      "The citizen uses a valid national identity card or passport as evidence of nationality and identity.",
      "Public-health, public-policy, and public-security exceptions remain.",
      "This does not establish free movement for an overseas-territory or non-national travel document.",
    ],
    sourceIds: ["ireland-free-movement-regulations-2015", "ireland-isd-eu-eea-switzerland"],
  },
  {
    id: "ireland-eea-swiss-citizens-free-movement-entry",
    title: "EEA and Swiss citizens have free-movement entry to Ireland",
    summary: "Icelandic, Liechtenstein, Norwegian, and Swiss citizens can enter Ireland without a visa under the single-market framework.",
    status: "visa_free",
    destinationCodes: ["IE"],
    passportCodes: IRELAND_EEA_SWISS_FREE_MOVEMENT_CODES,
    conditions: [
      "The rule applies to citizens using valid national travel documents, not refugee, residence, or other non-national documents.",
      "Identity-document, public-health, public-policy, and public-security conditions remain.",
    ],
    sourceIds: ["ireland-free-movement-regulations-2015", "ireland-isd-eu-eea-switzerland"],
  },
  {
    id: "ireland-british-citizens-cta-entry",
    title: "British citizens have Common Travel Area access to Ireland",
    summary: "British citizens can travel freely to Ireland within the Common Travel Area without an Irish visa.",
    status: "visa_free",
    destinationCodes: ["IE"],
    passportCodes: ["GB"],
    conditions: [
      "The GB ordinary-passport code models British citizen status rather than every British national document class.",
      "An officer may request evidence of identity, nationality, and the travel route.",
    ],
    sourceIds: ["ireland-isd-common-travel-area", "ireland-isd-visa-nationality-table"],
  },
  {
    id: "ireland-listed-ordinary-passport-visa-free",
    title: "Listed ordinary passports are visa-exempt for Ireland",
    summary: "Ireland's current nationality table marks these ordinary national passports as not requiring a pre-travel Irish visa.",
    status: "visa_free",
    destinationCodes: ["IE"],
    passportCodes: IRELAND_ORDINARY_VISA_FREE_CODES,
    conditions: [
      "This ordinary-national-passport rule does not cover refugee, stateless, diplomatic, official, service, British-status, or other special documents.",
      "Visa exemption does not itself authorise landing; an immigration officer decides permission and any duration or activity conditions.",
      "The official table does not establish one universal visitor duration for the entire cohort.",
    ],
    sourceIds: ["ireland-isd-visa-nationality-table", "ireland-immigration-act-2004-section-4", "ireland-visa-order-2014"],
  },
  {
    id: "ireland-listed-ordinary-passport-visa-required",
    title: "Listed ordinary passports require an Irish visitor visa",
    summary: "These ordinary national passport holders must obtain a short-stay C visa before travelling to Ireland for a visitor stay.",
    status: "visa_required",
    destinationCodes: ["IE"],
    passportCodes: IRELAND_ORDINARY_VISA_REQUIRED_CODES,
    conditions: [
      "This policy does not classify refugee, stateless, diplomatic, official, service, United Nations, or special travel documents.",
      "A short-stay C visa covers qualifying visits up to 90 days but permits travel rather than guaranteeing entry or duration.",
      "Ireland states that its online AVATS form is an application system and that it does not issue eVisas.",
      "Nicaragua, Saint Kitts and Nevis, and Saint Lucia have been visa-required since 15 June 2026.",
    ],
    sourceIds: ["ireland-isd-visa-nationality-table", "ireland-isd-short-stay-c-tourist-visa", "ireland-visa-order-2026-no2", "ireland-avats-portal"],
    application: {
      url: "https://www.visas.inis.gov.ie/avats/OnlineHome.aspx",
      label: "Start an application in Ireland's official AVATS system",
      processingTime: "Immigration Service Delivery says processing is generally about eight weeks after documents are received, but varies.",
      steps: [
        "Confirm that no narrow document-, residence-, or UK-visa exception applies.",
        "Create a Short Stay C visitor application in AVATS.",
        "Submit the signed summary, passport, and supporting documents to the office identified by AVATS.",
      ],
    },
  },
  {
    id: "uk-british-citizens-right-of-abode",
    title: "British citizens have right of abode in the United Kingdom",
    summary: "British citizens use citizenship access rather than an ETA or visitor visa to enter the United Kingdom.",
    status: "citizenship",
    destinationCodes: ["GB"],
    passportCodes: ["GB"],
    conditions: [
      "The GB code models British citizen passports and must not be read as every British national document status.",
      "Carrier document checks and treatment of another passport held by a dual national remain outside this rule.",
    ],
    sourceIds: ["uk-immigration-act-right-of-abode", "uk-eta-when-not-needed"],
  },
  {
    id: "uk-irish-citizens-common-travel-area",
    title: "Irish citizens have Common Travel Area access to the United Kingdom",
    summary: "Irish citizens generally do not require leave, an ETA, or a visa to enter or remain in the United Kingdom.",
    status: "visa_free",
    destinationCodes: ["GB"],
    passportCodes: ["IE"],
    conditions: [
      "The rule applies to Irish citizens rather than every traveller from Ireland or every Irish-issued document.",
      "Deportation orders, exclusion decisions, and specified international travel bans are exceptions.",
    ],
    sourceIds: ["uk-immigration-act-irish-citizens", "uk-common-travel-area-guidance", "uk-eta-when-not-needed"],
  },
  {
    id: "uk-eta-nationalities-before-2025",
    title: "Early United Kingdom ETA nationalities",
    summary: "These Gulf passport holders require an ETA for qualifying short visitor travel to the United Kingdom.",
    status: "eta",
    destinationCodes: ["GB"],
    passportCodes: UNITED_KINGDOM_EARLY_ETA_CODES,
    conditions: [
      "Qatar has required ETA for travel from 15 November 2023; the other listed nationalities from 22 February 2024.",
      "The route covers qualifying visitor stays up to six months and does not itself grant entry.",
      "Valid UK permission, specified British statuses, and lawful Irish residence with Common Travel Area travel can remove the ETA requirement.",
      "Airside transit and travel through border control have separate rules.",
    ],
    sourceIds: ["uk-immigration-rules-eta-national-list", "uk-immigration-rules-eta", "uk-eta-when-not-needed", "uk-transit-visa-overview", "uk-eta-apply"],
    application: {
      url: "https://www.gov.uk/eta/apply",
      label: "Apply through the official UK ETA service",
      steps: [
        "Confirm that the nationality, purpose, travel date, and exceptions make ETA appropriate.",
        "Apply online or in the UK ETA app using the passport intended for travel.",
        "Travel with the linked passport after grant; admission remains a border decision.",
      ],
    },
  },
  {
    id: "uk-eta-nationalities-from-january-2025",
    title: "United Kingdom ETA nationalities from January 2025",
    summary: "These passport holders require an ETA for qualifying short visitor travel to the United Kingdom.",
    status: "eta",
    destinationCodes: ["GB"],
    passportCodes: UNITED_KINGDOM_JANUARY_2025_ETA_CODES,
    effectiveFrom: "2025-01-08",
    conditions: [
      "Taiwan requires a passport containing the identification-card number; Hong Kong and Macao require the respective SAR passports.",
      "The route covers qualifying visitor stays up to six months and approval does not guarantee entry.",
      "Valid UK permission, specified British statuses, and lawful Irish residence with Common Travel Area travel can remove the ETA requirement.",
      "Airside transit and travel through border control have separate rules.",
    ],
    sourceIds: ["uk-immigration-rules-eta-national-list", "uk-immigration-rules-eta", "uk-immigration-rules-visitor-visa-national-list", "uk-transit-visa-overview", "uk-eta-apply"],
    application: {
      url: "https://www.gov.uk/eta/apply",
      label: "Apply through the official UK ETA service",
      steps: [
        "Confirm any Taiwan, Hong Kong, or Macao passport condition and other exception.",
        "Apply online or in the UK ETA app using the passport intended for travel.",
        "Travel with the linked passport after grant; admission remains a border decision.",
      ],
    },
  },
  {
    id: "uk-eta-nationalities-from-april-2025",
    title: "United Kingdom ETA nationalities from April 2025",
    summary: "These European passport holders require an ETA for qualifying short visitor travel to the United Kingdom.",
    status: "eta",
    destinationCodes: ["GB"],
    passportCodes: UNITED_KINGDOM_APRIL_2025_ETA_CODES,
    effectiveFrom: "2025-04-02",
    conditions: [
      "Irish citizens are outside this cohort, and Vatican City has separate Holy See document exceptions.",
      "The route covers qualifying visitor stays up to six months and approval does not guarantee entry.",
      "Valid UK permission, specified British statuses, and lawful Irish residence with Common Travel Area travel can remove the ETA requirement.",
      "Airside transit and travel through border control have separate rules.",
    ],
    sourceIds: ["uk-immigration-rules-eta-national-list", "uk-immigration-rules-eta", "uk-immigration-rules-visitor-visa-national-list", "uk-transit-visa-overview", "uk-eta-apply"],
    application: {
      url: "https://www.gov.uk/eta/apply",
      label: "Apply through the official UK ETA service",
      steps: [
        "Confirm that the trip and passport are within ETA visitor scope and no exception applies.",
        "Apply online or in the UK ETA app using the passport intended for travel.",
        "Travel with the linked passport after grant; admission remains a border decision.",
      ],
    },
  },
  {
    id: "uk-visitor-visa-national-ordinary-passports",
    title: "United Kingdom visa-national ordinary passports required physical or mixed-format entry clearance",
    summary: "Before the complete digital cutover, these ordinary-passport nationalities required a Standard Visitor visa or other appropriate entry clearance before travel without an exhaustive all-passport eVisa rule.",
    status: "visa_required",
    destinationCodes: ["GB"],
    passportCodes: UNITED_KINGDOM_VISITOR_VISA_CODES,
    effectiveTo: "2026-06-30",
    conditions: [
      "Document-specific exceptions, airside transit, organised school parties, and temporary transition rules are not flattened into this ordinary visitor policy.",
      "HKSAR and Macao SAR passports and qualifying Taiwan ID-number passports are modelled through ETA instead.",
      "The official process required an online application before travel and a visa application-centre appointment. From 25 February 2026 most visitor applicants received eVisas, but the published material did not define that partial nationality cohort exhaustively.",
      "This conservative historical policy ends on 30 June 2026. A separate current policy records the exhaustive eVisa-only route from 1 July 2026.",
      "Marriage or civil-partnership visits and stays over six months can require different entry clearance.",
    ],
    sourceIds: ["uk-immigration-rules-visitor-visa-national-list", "uk-standard-visitor-apply", "uk-transit-visa-overview"],
    application: {
      url: "https://www.gov.uk/standard-visitor/apply-standard-visitor-visa",
      label: "Follow the official UK Standard Visitor visa application",
      steps: [
        "Confirm that no document-specific or temporary exception applies and select the correct visitor route.",
        "Apply online before travel.",
        "Attend the required visa application-centre appointment and travel only after entry clearance is granted.",
      ],
    },
  },
  {
    id: "canada-citizens-entry-documents",
    title: "Canadian citizens do not need a visitor visa or eTA",
    summary: "Canadian citizens enter Canada using the required Canadian travel document rather than a visitor visa or eTA.",
    status: "citizenship",
    destinationCodes: ["CA"],
    passportCodes: ["CA"],
    conditions: [
      "Canadian citizens need a valid Canadian passport for air travel; accepted identification differs for land and sea travel.",
      "Most dual Canadian citizens need a Canadian passport; a limited rule applies to American-Canadian citizens.",
    ],
    sourceIds: ["ircc-entry-requirements-country", "ircc-eta-eligibility"],
  },
  {
    id: "canada-us-citizens-no-eta-or-visa",
    title: "United States citizens do not need a visitor visa or eTA",
    summary: "United States citizens can visit Canada without a visitor visa or eTA when carrying proper identification.",
    status: "visa_free",
    destinationCodes: ["CA"],
    passportCodes: ["US"],
    conditions: [
      "A valid United States passport is the recommended universally accepted travel and identification document.",
      "United States lawful permanent residence is a separate status-based exception and is not mapped to a passport nationality.",
    ],
    sourceIds: ["ircc-entry-requirements-country", "ircc-eta-eligibility"],
  },
  {
    id: "canada-eta-required-ordinary-passports-air",
    title: "Listed ordinary passports require an eTA for air travel",
    summary: "These nationalities need an eTA rather than a visitor visa to board a flight to or transit through Canada.",
    status: "eta",
    destinationCodes: ["CA"],
    passportCodes: CANADA_ETA_ORDINARY_PASSPORT_CODES,
    conditions: [
      "The traveller needs a valid passport and eTA for air travel or airport transit; approval does not guarantee entry.",
      "An eTA is generally not needed for land or sea arrival, though a valid passport remains required.",
      "Nationality-specific document qualifiers and status-based exceptions are modelled separately or remain outside nationality mapping.",
    ],
    sourceIds: ["ircc-entry-requirements-country", "ircc-eta-eligibility", "ircc-eta-apply"],
    application: {
      url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta/apply.html",
      label: "Apply on the official Government of Canada eTA service",
      steps: [
        "Complete the official online form using the passport intended for travel.",
        "Pay the application fee and wait for the decision.",
        "Travel with the same passport linked to the approved eTA.",
      ],
    },
  },
  {
    id: "canada-eta-document-constrained-nationalities",
    title: "Listed document-qualified passports require an eTA for air travel",
    summary: "These nationality codes qualify for an eTA only with the passport or travel-document type specified by Canada.",
    status: "eta",
    destinationCodes: ["CA"],
    passportCodes: CANADA_DOCUMENT_CONSTRAINED_ETA_CODES,
    conditions: [
      "GB requires British citizen status; HK requires an HKSAR passport; IL requires a national Israeli passport.",
      "RO requires an electronic passport; TW requires an ordinary foreign-affairs passport containing a personal identification number.",
      "VA requires a passport or travel document issued by Vatican City State.",
      "The ordinary eTA air, land and sea conditions also apply.",
    ],
    sourceIds: ["ircc-entry-requirements-country", "ircc-eta-eligibility", "ircc-eta-apply"],
    application: {
      url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta/apply.html",
      label: "Apply on the official Government of Canada eTA service",
      steps: [
        "Confirm that the passport or British-status condition in Canada's table is met.",
        "Complete the online eTA form using that passport or travel document.",
        "Travel by air with the same document linked to the approved eTA.",
      ],
    },
  },
  {
    id: "canada-visitor-visa-required-nationalities",
    title: "Listed ordinary passports require a Canadian visitor visa",
    summary: "These ordinary-passport nationalities require a valid visitor visa to visit or transit Canada by air, land, or sea.",
    status: "visa_required",
    destinationCodes: ["CA"],
    passportCodes: CANADA_VISITOR_VISA_REQUIRED_CODES,
    conditions: [
      "The rule applies by air, car, train, bus, or boat, including a cruise ship.",
      "Conditional eTA nationalities are modelled separately.",
      "Refugee, stateless, permanent-resident, and special document categories are not normalized to nationality codes.",
    ],
    sourceIds: ["ircc-entry-requirements-country", "ircc-eta-eligibility"],
  },
  {
    id: "canada-eta-x-conditionally-eligible-visa-required-nationalities",
    title: "Some visa-required nationalities have a conditional eTA route",
    summary: "These nationalities remain visitor-visa-required unless they meet every condition for Canada's eTA-X air-travel route.",
    status: "visa_required",
    destinationCodes: ["CA"],
    passportCodes: CANADA_CONDITIONAL_ETA_CODES,
    conditions: [
      "The traveller must fly to or transit through a Canadian airport for a temporary stay and hold a valid passport.",
      "The traveller must have held a Canadian visitor visa in the previous 10 years or hold a valid United States nonimmigrant visa when applying.",
      "A visitor visa is required if any condition is unmet or for arrival by land or sea.",
    ],
    sourceIds: ["ircc-entry-requirements-country", "ircc-eta-x-eligibility", "ircc-eta-apply"],
    application: {
      url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta/apply.html",
      label: "Check conditional eligibility and apply on Canada's official service",
      steps: [
        "Confirm the nationality, air-travel, temporary-stay, and prior-visa conditions.",
        "Apply online for an eTA using the passport intended for travel, or apply for a visitor visa.",
        "Use a visitor visa for land or sea arrival.",
      ],
    },
  },
  {
    id: "us-citizen-entry-document-scope",
    title: "U.S. citizens return under citizen-document rules",
    summary: "A U.S. citizen is not a foreign visitor-visa applicant and uses the citizen entry documents published by CBP.",
    status: "citizenship",
    destinationCodes: ["US"],
    passportCodes: ["US"],
    conditions: [
      "CBP requires a valid U.S. passport for entry by air and lists different document options for some land or sea travel.",
      "This does not determine treatment of another passport held by a dual U.S. citizen.",
    ],
    sourceIds: ["us-cbp-us-citizen-entry-documents"],
  },
  {
    id: "us-canadian-ordinary-visitor-visa-exception",
    title: "Canadian citizens generally do not need a visitor visa",
    summary: "Canadian citizens generally do not require a visa for temporary tourism or business visits to the United States.",
    status: "visa_free",
    destinationCodes: ["US"],
    passportCodes: ["CA"],
    conditions: [
      "The rule is for Canadian citizens, not Canadian permanent residents or other holders of Canadian-issued documents.",
      "E, K, S, and V classifications remain exceptions, and documentary and admissibility requirements still apply.",
    ],
    sourceIds: ["us-cfr-8-212-1", "us-state-visitor-visa"],
  },
  {
    id: "us-bahamian-visitor-visa-with-preclearance-exception",
    title: "Bahamian visitors generally need a visa, with a narrow preclearance exception",
    summary: "A Bahamian national generally needs a visitor visa unless a U.S. immigration officer in the Bahamas finds the traveller clearly admissible before embarkation.",
    status: "visa_required",
    destinationCodes: ["US"],
    passportCodes: ["BS"],
    conditions: [
      "The exception applies only after the required examination in the Bahamas before or at embarkation by vessel or aircraft.",
      "A passport is required, and travel outside the narrow examination route remains visa-required.",
    ],
    sourceIds: ["us-cfr-8-212-1"],
    application: UNITED_STATES_VISITOR_VISA_APPLICATION,
  },
  {
    id: "us-cofa-nonimmigrant-entry",
    title: "Eligible COFA citizens may seek nonimmigrant admission without visas",
    summary: "Eligible citizens of Micronesia, the Marshall Islands, and Palau may apply for U.S. nonimmigrant admission without visas under the Compacts of Free Association.",
    status: "visa_free",
    destinationCodes: ["US"],
    passportCodes: ["FM", "MH", "PW"],
    conditions: [
      "The Compact rules cover qualifying citizens rather than every travel document issued by these countries.",
      "Admission is not guaranteed and U.S. inadmissibility grounds continue to apply.",
    ],
    sourceIds: ["us-uscis-fsm-rmi-cofa", "us-uscis-palau-cofa"],
  },
  {
    id: "us-mexican-b1-b2-border-crossing-card",
    title: "Mexican visitors require a B-1/B-2 visa or Border Crossing Card",
    summary: "Mexican citizens seeking ordinary visitor admission generally need a nonimmigrant visa; the Border Crossing Card is a combined B-1/B-2 visa document.",
    status: "visa_required",
    destinationCodes: ["US"],
    passportCodes: ["MX"],
    conditions: [
      "The Border Crossing Card is a visitor visa, not a visa-free entitlement.",
      "It is issued only to qualifying citizens who reside in Mexico, with separate rules governing ports, documents, distance, and stay.",
      "Crew, official-passport, and special-document provisions remain outside this ordinary-passport visitor policy.",
    ],
    sourceIds: ["us-state-visitor-visa", "us-state-bcc", "us-cfr-8-212-1"],
    application: UNITED_STATES_VISITOR_VISA_APPLICATION,
  },
  {
    id: "us-prc-b1-b2-evus-condition",
    title: "PRC visitors require a visitor visa and some also require EVUS",
    summary: "A PRC passport holder needs a B-1, B-2, or B-1/B-2 visa; holders of specified 10-year visas must also maintain EVUS enrollment.",
    status: "visa_required",
    destinationCodes: ["US"],
    passportCodes: ["CN"],
    conditions: [
      "EVUS is an additional condition for specified 10-year visa holders, not a substitute for a visitor visa.",
      "A visa permits travel to request entry and does not guarantee admission.",
    ],
    sourceIds: ["us-state-visitor-visa"],
    application: UNITED_STATES_VISITOR_VISA_APPLICATION,
  },
  {
    id: "us-non-vwp-ordinary-visitor-visa-cohort",
    title: "Other ordinary-passport visitors require a B-1/B-2 visa",
    summary: "The listed ordinary-passport nationalities require a B-1, B-2, or B-1/B-2 visitor visa for temporary business or tourism travel.",
    status: "visa_required",
    destinationCodes: ["US"],
    passportCodes: UNITED_STATES_CURRENT_VISITOR_VISA_REQUIRED_GENERAL_CODES,
    conditions: [
      "This classification does not cover work, study, residence, crew, transit, diplomatic, official, refugee, or non-visitor routes.",
      "Nationalities currently affected by Presidential Proclamation 10998 are excluded because its entry and visa-issuance suspensions, exceptions, and existing-visa rules cannot be represented accurately as a single visa-required status.",
      "Returning lawful permanent residents use permanent-resident documents rather than a B visitor visa.",
      "The Guam-CNMI waiver, emergency waivers, and other case-specific exceptions do not create a nationality-wide continental U.S. visitor rule.",
      "A visa is individually adjudicated and permits travel to request entry rather than guaranteeing admission.",
    ],
    sourceIds: ["us-state-visitor-visa", "us-cfr-8-212-1", "us-cbp-lpr-entry-documents"],
    application: UNITED_STATES_VISITOR_VISA_APPLICATION,
  },
  {
    id: "us-vwp-esta-ordinary-passport-cohort",
    title: "United States Visa Waiver Program requires ESTA",
    summary: "The listed VWP nationalities need valid ESTA approval for qualifying short tourism, business, or transit travel without a visa.",
    status: "eta",
    destinationCodes: ["US"],
    passportCodes: UNITED_STATES_VWP_CODES,
    conditions: [
      "The traveller must hold an ICAO-compliant ePassport and obtain valid ESTA approval before travel.",
      "Qualifying business, tourism, or transit stays are limited to 90 days; work, permanent residence, and several other purposes require a visa.",
      "British and Taiwan passport qualification, carrier rules, certain travel histories, and specified dual nationalities can require a visa instead.",
      "ESTA approval does not guarantee admission.",
    ],
    sourceIds: ["us-state-vwp"],
    application: {
      url: "https://esta.cbp.dhs.gov/",
      label: "Apply on the official U.S. Customs and Border Protection ESTA service",
      steps: [
        "Confirm that the passport and planned journey meet Visa Waiver Program conditions.",
        "Request ESTA on the official CBP website before travel.",
        "Travel with the same ePassport linked to the valid approval.",
      ],
    },
  },
  {
    id: "hong-kong-current-visitor-waivers",
    title: "Hong Kong publishes visa-free periods for ordinary visitors",
    summary: "The Immigration Department's August 2026 schedule lists visa-free visitor periods for the named nationalities and travel documents.",
    status: "visa_free",
    destinationCodes: ["HK"],
    passportCodes: HONG_KONG_VISA_FREE_CODES,
    conditions: [
      "The permitted visitor period varies by passport and is shown in the official schedule.",
      "Normal immigration requirements still apply, and permission to land is not automatic.",
      "The Albania and Serbia entries apply to biometric passports; the schedule also contains document-specific exceptions for several nationalities.",
      "Visitor status does not permit employment, study, residence, or joining a business.",
    ],
    sourceIds: ["hong-kong-visitor-requirements-2026-08"],
  },
  {
    id: "hong-kong-current-prior-visa-list",
    title: "Hong Kong lists nationalities that require a visit visa",
    summary: "The Immigration Department's August 2026 schedule requires the listed ordinary-passport visitors to obtain a visa or entry permit before travel.",
    status: "visa_required",
    destinationCodes: ["HK"],
    passportCodes: HONG_KONG_VISA_REQUIRED_CODES,
    conditions: [
      "Some diplomatic and official passport holders have different exemptions; this policy represents ordinary-passport access.",
      "Direct airside transit exceptions vary by nationality and do not establish permission to enter Hong Kong.",
      "Applications remain subject to individual assessment and normal immigration requirements.",
    ],
    sourceIds: ["hong-kong-visitor-requirements-2026-08"],
  },
  {
    id: "hong-kong-prc-passport-visitor-entry-permit",
    title: "PRC passport holders require an entry permit for Hong Kong visits",
    summary: "Holders of People's Republic of China passports must obtain an entry permit for social and business visits to Hong Kong.",
    status: "visa_required",
    destinationCodes: ["HK"],
    passportCodes: ["CN"],
    conditions: [
      "This policy concerns social and business visits made using a People's Republic of China passport.",
      "A separate transit concession permits a qualifying stay of up to seven days with confirmed onward travel.",
      "Mainland residents commonly use an Exit-entry Permit and appropriate endorsement under separate arrangements.",
    ],
    sourceIds: ["hong-kong-special-arrangements"],
  },
  {
    id: "hong-kong-india-pre-arrival-registration-2017",
    title: "Pre-arrival registration became mandatory for Indian visitors",
    summary: "Indian passport holders must successfully complete free online pre-arrival registration before a visa-free visit or non-airside transit of up to 14 days.",
    status: "eta",
    destinationCodes: ["HK"],
    passportCodes: ["IN"],
    announcedOn: "2016-12-12",
    effectiveFrom: "2017-01-23",
    conditions: [
      "The Indian passport must normally be valid for at least six months.",
      "A successful registration is valid for six months or until the linked passport expires, whichever is earlier.",
      "The signed notification slip must be used with the passport linked to the registration.",
      "Each qualifying visit may last up to 14 days; unsuccessful registration requires a visit-visa application.",
    ],
    sourceIds: ["hong-kong-india-par-introduction", "hong-kong-india-par-current"],
    application: {
      url: "https://www.gov.hk/en/apps/immdes2parreg.htm",
      label: "Register on the official Hong Kong government portal",
      processingTime: "The Immigration Department says the online system displays the result immediately.",
      steps: [
        "Open the official pre-arrival registration service and enter the details exactly as shown in the Indian passport.",
        "Submit the free registration and check the result.",
        "Print and sign the notification slip generated after successful registration.",
        "Travel with the signed slip and the same valid passport used for the registration.",
      ],
    },
  },
] as const;

// Keep approved research artifacts immutable while ending only the superseded
// nationality slices. The other members retain their original evidence dates.
const DATED_POLICY_SUCCESSIONS: Record<string, {
  codes: string[];
  through: string;
  resumes?: { date: string; announcedOn: string; sourceId: string; title: string; summary: string };
}> = {
  "russia-ordinary-passports-visa-free-30-days": { codes: ["ME"], through: "2026-10-31" },
  "hong-kong-current-prior-visa-list": { codes: ["NI", "SB"], through: "2026-08-25" },
  "french-guiana-ordinary-passport-advance-visa-complement": { codes: ["BR"], through: "2026-07-30" },
  "israel-visitor-visa-required-ordinary-passports": { codes: ["CO"], through: "2026-08-31" },
  "colombia-other-ordinary-passports-electronic-visitor-visa": { codes: ["IL"], through: "2026-09-03" },
  "turkiye-named-ordinary-passport-visa-exemption": { codes: ["ME"], through: "2026-12-06" },
  "uk-standard-visitor-visa-nationals-current-evisa-2026": { codes: ["ER"], through: "2026-12-09" },
  "uruguay-named-and-explicit-residual-ordinary-passports-advance-visa": { codes: ["CN"], through: "2026-12-31" },
  "new-zealand-standard-visa-waiver-traveller-nzeta": {
    codes: ["KW"], through: "2026-11-11",
    resumes: {
      date: "2027-02-12",
      announcedOn: "2026-11-12",
      sourceId: "pass425-nz-inz-waiver-operational-manual",
      title: "Kuwaiti ordinary passports: NZeTA scheduled to resume",
      summary: "The current special direction is scheduled to end at 23:59 NZDT on 11 February 2027. The underlying NZeTA route resumes unless Immigration New Zealand announces a new direction.",
    },
  },
};

// BR 99/2026 expressly revokes the complete 2025 Order on 17 September.
// Preserve both old cohorts in the audit artifact and public history, but do
// not let them prove today's category after the new Schedule takes effect.
const REVIEWED_POLICY_END_DATES: Readonly<Record<string, string>> = {
  "thailand-60-day-ordinary-passport-visa-exemption": "2026-09-14",
  "thailand-current-60-day-waiver-until-gazette-transition-2026": "2026-09-14",
  "thailand-15-day-ordinary-passport-visa-on-arrival": "2026-09-14",
  "thailand-current-15-day-voa-until-gazette-transition-2026": "2026-09-14",
  "thailand-global-evisa-foreign-ordinary-passports": "2026-09-14",
  "bermuda-unlisted-nationals-visa-free-bona-fide-visits": "2026-09-16",
  "bermuda-listed-nationals-conditional-travel-authorization-required": "2026-09-16",
};

// A complete, independently reviewed same-scope refresh replaces the displayed
// record, not the archived artifact. Keep one timeline event for one policy.
export const REVIEWED_POLICY_REFRESHES: Readonly<Record<string, string>> = {
  "thailand-60-day-ordinary-passport-visa-exemption": "thailand-current-60-day-waiver-until-gazette-transition-2026",
  "thailand-15-day-ordinary-passport-visa-on-arrival": "thailand-current-15-day-voa-until-gazette-transition-2026",
  "pass414-me-kazakhstan-prior-visa-from-october-2": "pass418-me-kazakhstan-prior-visa-from-october-2",
  "montenegro-belarus-russia-temporary-30-days": "pass418-me-belarus-russia-waiver-through-october-31",
  "montenegro-saudi-turkiye-temporary-30-days": "pass418-me-saudi-turkiye-waiver-through-october-31",
  "montenegro-belarus-russia-saudi-turkiye-advance-visa-from-november-2026": "pass418-me-four-passports-prior-visa-from-november-1",
  "vietnam-resolution44-12-nationals-visa-exempt": "pass417-vn-resolution44-current-entry-conditions",
  "vietnam-resolution229-12-nationals-visa-exempt": "pass417-vn-resolution229-current-tourist-entry-conditions",
  "vietnam-bilateral-ordinary-passport-short-stay-waivers": "pass415-vn-bilateral-ordinary-thirty-day-waivers",
  "cambodia-temporary-prc-hksar-macao-tourist-visa-exemption": "pass414-kh-chinese-tourist-trial-through-october15",
  "bosnia-direct-gulf-ordinary-passports-temporary-visa-free-2026": "pass414-ba-gulf-seasonal-waiver-through-september-2026",
  "montenegro-kazakhstan-seasonal-30-days": "pass414-me-kazakhstan-seasonal-waiver-through-october-1",
  "montenegro-kazakhstan-advance-visa-from-october-2026": "pass414-me-kazakhstan-prior-visa-from-october-2",
};

// Refine only the independently reread passport slice of a broader record.
// This changes its public presentation, not its archived evidence or legal dates.
export const REVIEWED_POLICY_REFINEMENTS: Readonly<Record<string, readonly string[]>> = {
  "ireland-listed-ordinary-passport-visa-required": ["pass421-ie-tunisian-ordinary-tourist-visa"],
  "anguilla-live-selector-evisa-eligible-ordinary-passports": ["pass419-ai-taiwan-ordinary-visitor-electronic-visa"],
  "thailand-bilateral-14-day-ordinary-passport-visa-exemption": [
    "pass419-thailand-bilateral-14-day-ordinary-tourist-current-2026",
    "pass419-thailand-bilateral-30-day-ordinary-tourist-current-2026",
  ],
  "thailand-bilateral-30-day-ordinary-passport-visa-exemption": ["pass419-thailand-bilateral-90-day-ordinary-tourist-current-2026"],
  "thailand-bilateral-90-day-ordinary-passport-visa-exemption": ["pass419-thailand-bilateral-90-day-ordinary-tourist-current-2026"],
};

// Current destination guidance can supersede an older issuer's description
// without establishing a date of legal change. Keep the older source and scope
// in the audit artifact; remove only the superseded destination from public proof.
const REVIEWED_UNDATED_DESTINATION_REPLACEMENTS: Readonly<Record<string, { destination: string; replacementId: string }>> = {
  "colombian-ordinary-passport-solomon-islands-consular-visitor-visa-2026": {
    destination: "SB", replacementId: "pass420-sb-colombia-palestine-tourist-evisa",
  },
  "palestinian-ordinary-passport-2026-advance-visa-cohort": {
    destination: "SB", replacementId: "pass420-sb-colombia-palestine-tourist-evisa",
  },
};
const policyById = new Map(BASE_VISA_POLICY_EVIDENCE.map((policy) => [policy.id, policy]));
const refreshScope = (policy: VisaPolicyEvidence) => JSON.stringify({
  status: policy.status,
  passportCodes: policy.passportCodes ? [...policy.passportCodes].sort() : null,
  excludedPassportCodes: [...(policy.excludedPassportCodes ?? [])].sort(),
  destinationCodes: [...policy.destinationCodes].sort(),
  effectiveFrom: policy.effectiveFrom ?? null,
  effectiveTo: policy.effectiveTo ?? null,
});
for (const [previousId, replacementId] of Object.entries(REVIEWED_POLICY_REFRESHES)) {
  const previous = policyById.get(previousId);
  const replacement = policyById.get(replacementId);
  if (!previous || !replacement || refreshScope(previous) !== refreshScope(replacement)) {
    throw new Error(`Reviewed refresh must preserve the exact policy scope: ${previousId} -> ${replacementId}`);
  }
}
const refinedPassportCodes = new Map<string, Set<string>>();
for (const [previousId, replacementIds] of Object.entries(REVIEWED_POLICY_REFINEMENTS)) {
  const previous = policyById.get(previousId);
  if (!previous?.passportCodes || REVIEWED_POLICY_REFRESHES[previousId]) {
    throw new Error(`Reviewed refinement needs an explicit unreplaced cohort: ${previousId}`);
  }
  const removed = new Set<string>();
  for (const replacementId of replacementIds) {
    const replacement = policyById.get(replacementId);
    if (!replacement?.passportCodes
      || refreshScope({ ...replacement, passportCodes: previous.passportCodes }) !== refreshScope(previous)) {
      throw new Error(`Reviewed refinement must preserve status, destination and legal dates: ${previousId} -> ${replacementId}`);
    }
    const overlap = replacement.passportCodes.filter((code) => previous.passportCodes!.includes(code));
    if (!overlap.length || overlap.some((code) => removed.has(code))) {
      throw new Error(`Reviewed refinement needs non-overlapping passport slices: ${previousId} -> ${replacementId}`);
    }
    overlap.forEach((code) => removed.add(code));
  }
  if (!removed.size) throw new Error(`Reviewed refinement cannot be empty: ${previousId}`);
  refinedPassportCodes.set(previousId, removed);
}
for (const id of Object.keys(REVIEWED_POLICY_END_DATES)) {
  if (!policyById.has(id)) throw new Error(`Cannot end a missing reviewed policy: ${id}`);
}
for (const [previousId, { destination, replacementId }] of Object.entries(REVIEWED_UNDATED_DESTINATION_REPLACEMENTS)) {
  const previous = policyById.get(previousId);
  const replacement = policyById.get(replacementId);
  if (!previous?.passportCodes?.length || !replacement?.passportCodes?.length
    || !previous.destinationCodes.includes(destination) || !replacement.destinationCodes.includes(destination)
    || previous.status === replacement.status
    || previous.effectiveFrom || previous.effectiveTo || replacement.effectiveFrom || replacement.effectiveTo
    || previous.passportCodes.some((code) => !replacement.passportCodes!.includes(code)
      || previous.excludedPassportCodes?.includes(code) || replacement.excludedPassportCodes?.includes(code))) {
    throw new Error(`Undated replacement must directly verify the entire destination slice: ${previousId} -> ${replacementId}`);
  }
}

export const VISA_POLICY_EVIDENCE: readonly VisaPolicyEvidence[] = BASE_VISA_POLICY_EVIDENCE.flatMap((policy) => {
  if (REVIEWED_POLICY_REFRESHES[policy.id]) return [];
  const refined = refinedPassportCodes.get(policy.id);
  const passportCodes = refined ? policy.passportCodes!.filter((code) => !refined.has(code)) : policy.passportCodes;
  if (passportCodes?.length === 0) return [];
  const replacedDestination = REVIEWED_UNDATED_DESTINATION_REPLACEMENTS[policy.id]?.destination;
  const destinationCodes = replacedDestination ? policy.destinationCodes.filter((code) => code !== replacedDestination) : policy.destinationCodes;
  if (!destinationCodes.length) return [];
  const enriched = { ...policy, passportCodes, destinationCodes, allowedStays: policy.allowedStays ?? REVIEWED_ALLOWED_STAYS[policy.id] };
  const reviewedEnd = REVIEWED_POLICY_END_DATES[policy.id];
  if (reviewedEnd) return [{ ...enriched, title: `${policy.title} (historical)`, effectiveTo: reviewedEnd }];
  const succession = DATED_POLICY_SUCCESSIONS[policy.id];
  if (!succession) return [enriched];
  if (!passportCodes) throw new Error(`Dated succession needs an explicit cohort: ${policy.id}`);
  const affected = passportCodes.filter((code) => succession.codes.includes(code));
  return [
    {
      ...enriched,
      passportCodes: passportCodes.filter((code) => !succession.codes.includes(code)),
      // This historical Brazil-only condition is not a current cohort rule.
      conditions: policy.id === "french-guiana-ordinary-passport-advance-visa-complement"
        ? policy.conditions?.filter((condition) => !condition.startsWith("Brazil's listed"))
        : policy.conditions,
    },
    {
      ...enriched,
      id: `${policy.id}-before-${succession.through}`,
      title: `${policy.title} (historical: ${succession.codes.join(" / ")})`,
      passportCodes: affected,
      effectiveTo: succession.through,
    },
    ...(succession.resumes ? [{
      ...enriched,
      id: `${policy.id}-resumes-${succession.resumes.date}`,
      title: succession.resumes.title,
      summary: succession.resumes.summary,
      passportCodes: affected,
      announcedOn: succession.resumes.announcedOn,
      effectiveFrom: succession.resumes.date,
      sourceIds: [...policy.sourceIds, succession.resumes.sourceId],
    }] : []),
  ];
});
