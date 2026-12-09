// Explicit local-date cutovers backed by reviewed notices. All other policy
// dates keep the existing UTC convention.
const CUTOVERS = [
  { passport: "ME", destination: "TR", localStart: "2026-12-07T00:00:00+03:00" },
  { passport: "IN", destination: "MY", localStart: "2027-01-01T00:00:00+08:00" },
].map((entry) => ({ ...entry, at: Date.parse(entry.localStart), date: entry.localStart.slice(0, 10) }));

export function readVisaPolicyClock(now = Date.now()) {
  const utcDate = new Date(now).toISOString().slice(0, 10);
  const early = CUTOVERS.find(({ at, date }) => now >= at && utcDate < date);
  return {
    utcDate,
    cacheKey: early ? `${utcDate}:${early.destination}` : utcDate,
    dateFor: (passport: string, destination: string) =>
      early && passport === early.passport && destination === early.destination ? early.date : utcDate,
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
