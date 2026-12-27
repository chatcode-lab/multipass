import { expect, test } from "@playwright/test";

test("the UK visitor visa penalty replaces the old Eritrea eVisa route across formats", async ({ page, request }) => {
  test.skip(Date.now() < Date.parse("2026-12-10T15:00:00Z"), "The penalty has not started yet.");
  const path = "/eritrea-united-kingdom-entry-restricted";
  const former = await request.get("/eritrea-united-kingdom-evisa", { maxRedirects: 0 });
  expect(former.status()).toBe(308);
  expect(former.headers().location).toBe(path);
  await page.goto(path, { waitUntil: "domcontentloaded" });
  await expect(page.locator(".visa-relation-hero .status-pill")).toHaveText("Entry restricted");
  await expect(page.locator(".evidence-timeline")).toContainText("A valid UK visa is not cancelled solely because of the penalty");
  await expect(page.locator(".visa-relation-hero .allowed-stay-summary")).toHaveCount(0);
  const markdown = await request.get(`${path}.md`);
  expect(await markdown.text()).toContain("15:00 GMT on 10 December 2026");
  const api = await request.get("/api/v1/visa/ER/GB");
  expect(await api.json()).toMatchObject({ status: "entry_restricted", supportsCurrentStatus: true, allowedStays: [] });
});

test("Mongolia shows the separate Korean tourist waiver extension across formats", async ({ page, request }) => {
  test.skip(Date.now() >= Date.parse("2028-01-01T00:00:00Z"), "The extension has expired.");
  const path = "/south-korea-mongolia-visa-free";
  await page.goto(path, { waitUntil: "domcontentloaded" });
  await expect(page.locator(".visa-relation-hero .status-pill")).toHaveText("Visa-free");
  await expect(page.locator(".evidence-timeline")).toContainText("Mongolian tourist visa waiver extended through 2027");
  const markdown = await request.get(`${path}.md`);
  expect(await markdown.text()).toContain("Up to 90 days for tourism");
  const api = await request.get("/api/v1/visa/KR/MN");
  expect(await api.json()).toMatchObject({
    status: "visa_free", supportsCurrentStatus: true,
    policies: expect.arrayContaining([expect.objectContaining({
      id: "pass427-mn-south-korea-tourist-waiver-through-2027", effectiveFrom: "2027-01-01", effectiveTo: "2027-12-31",
    })]),
  });
});
