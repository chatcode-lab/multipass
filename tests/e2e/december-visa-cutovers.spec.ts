import { expect, test } from "@playwright/test";

test("Montenegro's current Türkiye visa replaces the former waiver in every public surface", async ({ page, request }) => {
  const path = "/montenegro-turkiye-visa";
  for (const suffix of ["", ".md"]) {
    const redirect = await request.get(`/montenegro-turkiye-visa-free${suffix}`, { maxRedirects: 0 });
    expect(redirect.status()).toBe(308);
    expect(redirect.headers().location).toBe(path + suffix);
  }
  await page.goto(path);
  await expect(page.locator(".visa-relation-hero .status-pill")).toHaveText("Visa required");
  await expect(page.getByRole("heading", { name: /ordinary Montenegrin passports require a visa/i })).toBeVisible();
  await expect(page.locator(".visa-relation-hero .allowed-stay-summary")).toHaveCount(0);
  const markdown = await (await request.get(path + ".md")).text();
  expect(markdown).toContain("Current access classification: **Visa required**");
  const api = await (await request.get("/api/v1/visa/ME/TR")).json();
  expect(api).toMatchObject({ status: "visa_required", supportsCurrentStatus: true, allowedStays: [] });
  const reverse = await (await request.get("/api/v1/visa/TR/ME")).json();
  expect(reverse.policies).not.toContainEqual(expect.objectContaining({ id: "pass424-tr-montenegro-ordinary-prior-visa" }));
  const passport = await (await request.get("/api/v1/passports/ME")).json();
  expect(passport.statuses.TR).toBe(api.status);
  await page.goto("/destination/turkiye");
  await expect(page.locator('[data-destination-passport-row][data-code="ME"] a')).toHaveAttribute("href", path);
});

test("India–Malaysia warns about the dated eVisa while keeping the current route consistent", async ({ page, request }) => {
  const upcoming = Date.now() < Date.parse("2027-01-01T00:00:00+08:00");
  const status = upcoming ? "visa_free" : "evisa";
  const path = upcoming ? "/india-malaysia-visa-free" : "/india-malaysia-evisa";
  const alias = upcoming ? "/india-malaysia-evisa" : "/india-malaysia-visa-free";
  for (const suffix of ["", ".md"]) {
    const redirect = await request.get(alias + suffix, { maxRedirects: 0 });
    expect(redirect.status()).toBe(upcoming ? 307 : 308);
    expect(redirect.headers().location).toBe(path + suffix);
  }
  await page.goto(path);
  await expect(page.locator(".visa-relation-hero .status-pill")).toHaveText(upcoming ? "Visa-free" : "eVisa");
  const notice = page.locator(".visa-relation-upcoming");
  if (upcoming) await expect(notice).toContainText("From 1 January 2027");
  else {
    await expect(notice).toHaveCount(0);
    await expect(page.locator(".visa-relation-hero .allowed-stay-summary")).toHaveCount(0);
    await expect(page.locator(".application-guide a")).toHaveAttribute("href", /malaysiavisa\.imi\.gov\.my/);
  }
  const markdown = await (await request.get(path + ".md")).text();
  expect(markdown).toContain("Indian ordinary passports: advance eVisa from 1 January 2027");
  expect(markdown.includes("**Upcoming change:**")).toBe(upcoming);
  const api = await (await request.get("/api/v1/visa/IN/MY")).json();
  expect(api).toMatchObject({ status, supportsCurrentStatus: true });
  if (upcoming) {
    expect(api.upcomingStatusChange).toMatchObject({ status: "evisa", effectiveFrom: "2027-01-01" });
  } else {
    expect(api.upcomingStatusChange).toBeUndefined();
    expect(api.allowedStays).toEqual([]);
  }
  const passport = await (await request.get("/api/v1/passports/IN")).json();
  expect(passport.statuses.MY).toBe(status);
  await page.goto("/destination/malaysia");
  await expect(page.locator('[data-destination-passport-row][data-code="IN"]')).toHaveAttribute("data-status", status);
  await expect(page.locator('[data-destination-passport-row][data-code="IN"] a')).toHaveAttribute("href", path);
});
