import { expect, test } from "@playwright/test";

test("Kuwait–New Zealand shows the active Visitor Visa requirement across public routes", async ({ page, request }) => {
  const now = Date.now();
  test.skip(now < Date.parse("2026-11-12T10:59:00Z") || now >= Date.parse("2027-02-11T10:59:00Z"),
    "This browser check covers the temporary suspension; its boundaries are exercised with a fake clock in the unit suite.");
  const path = "/kuwait-new-zealand-visa";
  for (const suffix of ["", ".md"]) {
    const priorAlias = await request.get(`/kuwait-new-zealand-eta${suffix}`, { maxRedirects: 0 });
    expect(priorAlias.status()).toBe(307);
    expect(priorAlias.headers().location).toBe(path + suffix);
  }
  await page.goto(path);
  await expect(page.locator(".visa-relation-hero .status-pill")).toHaveText("Visa required");
  await expect(page.locator(".visa-relation-hero .allowed-stay-summary")).toHaveCount(0);
  await expect(page.locator(".visa-relation-upcoming")).toContainText("23:59 NZDT on 11 February 2027");
  await expect(page.locator(".application-guide a")).toHaveAttribute("href", /immigration\.govt\.nz\/visas\/visitor-visa/);
  const markdown = await (await request.get(path + ".md")).text();
  expect(markdown).toContain("Current access classification: **Visa required**");
  expect(markdown).toContain("23:59 on 11 February 2027");
  const api = await (await request.get("/api/v1/visa/KW/NZ")).json();
  expect(api).toMatchObject({ status: "visa_required", supportsCurrentStatus: true, allowedStays: [] });
  const passport = await (await request.get("/api/v1/passports/KW")).json();
  expect(passport.statuses.NZ).toBe("visa_required");
  await page.goto("/destination/new-zealand");
  await expect(page.locator('[data-destination-passport-row][data-code="KW"] a')).toHaveAttribute("href", path);
});
