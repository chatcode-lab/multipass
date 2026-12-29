// Explicit local-time cutovers backed by reviewed notices. All other policy
// dates keep the existing UTC convention. On a partial day, use the policy
// date on each side of the precise instant rather than waiting for UTC midnight.
const CUTOVER_NOTICES: Array<{
  passport: string;
  destination: string;
  localStart: string;
  previousPolicyDate?: string;
  nextPolicyDate?: string;
}> = [
  {
    passport: "KW", destination: "NZ", localStart: "2026-11-12T23:59:00+13:00",
    previousPolicyDate: "2026-11-11",
  },
  { passport: "ME", destination: "TR", localStart: "2026-12-07T00:00:00+03:00" },
  { passport: "ER", destination: "GB", localStart: "2026-12-10T15:00:00Z", previousPolicyDate: "2026-12-09" },
  { passport: "IN", destination: "MY", localStart: "2027-01-01T00:00:00+08:00" },
  { passport: "CN", destination: "UY", localStart: "2027-01-01T00:00:00-03:00", previousPolicyDate: "2026-12-31" },
  {
    passport: "KW", destination: "NZ", localStart: "2027-02-11T23:59:00+13:00",
    nextPolicyDate: "2027-02-12",
  },
];
const CUTOVERS = CUTOVER_NOTICES.map((entry) => ({
  ...entry,
  at: Date.parse(entry.localStart),
  utcDate: new Date(entry.localStart).toISOString().slice(0, 10),
  date: entry.nextPolicyDate ?? entry.localStart.slice(0, 10),
}));

export function readVisaPolicyClock(now = Date.now()) {
  const utcDate = new Date(now).toISOString().slice(0, 10);
  const cutover = CUTOVERS.find((entry) => entry.utcDate === utcDate);
  const localDate = (cutover && (now >= cutover.at ? cutover.date : cutover.previousPolicyDate)) ?? utcDate;
  return {
    utcDate,
    cacheKey: cutover && localDate !== utcDate ? `${utcDate}:${cutover.destination}:${localDate}` : utcDate,
    dateFor: (passport: string, destination: string) =>
      cutover && passport === cutover.passport && destination === cutover.destination ? localDate : utcDate,
  };
}

export function hasUpcomingVisaCutover(passport: string, destination: string, now = Date.now()): boolean {
  return CUTOVERS.some((entry) => entry.passport === passport && entry.destination === destination && now < entry.at);
}

/** Do not let browser, CDN or stale reuse cross a scheduled category change. */
export function visaCutoverCacheControl(value: string, startedAt: number, now = Date.now()): string {
  const cutover = CUTOVERS.find(({ at }) => at > startedAt);
  if (!cutover || !value.includes("public")) return value;
  const remaining = Math.floor((cutover.at - now) / 1_000);
  if (remaining <= 0) return "private, no-store";
  const browser = Number(value.match(/(?:^|,\s*)max-age=(\d+)/)?.[1] ?? 300);
  const edge = Number(value.match(/s-maxage=(\d+)/)?.[1] ?? browser);
  const stale = Number(value.match(/stale-while-revalidate=(\d+)/)?.[1] ?? 86400);
  if (browser + stale <= remaining && edge + stale <= remaining) return value;
  const browserTtl = Math.min(browser, remaining);
  const edgeTtl = Math.min(edge, remaining);
  const staleTtl = Math.min(stale, remaining - Math.max(browserTtl, edgeTtl));
  return `public, max-age=${browserTtl}, s-maxage=${edgeTtl}, stale-while-revalidate=${staleTtl}`;
}
