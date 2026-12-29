import { expect, test } from "@playwright/test";

test("the China–Uruguay waiver is dated, conditional and source-linked across public formats", async ({ page, request }) => {
  const isUpcoming = Date.now() < Date.parse("2027-01-01T03:00:00Z");
  const oldPath = "/china-uruguay-visa";
  const path = isUpcoming ? oldPath : "/china-uruguay-status-unknown";
  await page.goto(oldPath, { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(new RegExp(`${path}$`));
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index,follow/);
  await expect(page.locator(".conditional-evidence")).toContainText("Port of Carmelo");
  await expect(page.locator(".conditional-evidence")).toContainText("A third-country visa is not needed");
  await expect(page.locator('.conditional-evidence a[href*="mrree_548.pdf"]')).toBeVisible();
  if (isUpcoming) {
    await expect(page.locator(".visa-relation-hero .status-pill")).toHaveText("Visa required");
    await expect(page.locator(".visa-relation-upcoming")).toContainText("1 January 2027");
  } else {
    await expect(page.locator(".visa-relation-status")).toContainText("Conditional entry requirements");
    await expect(page.locator(".evidence-layout")).toContainText("Historical policy");
  }
  const md = await (await request.get(`${path}.md`)).text();
  expect(md).toContain(isUpcoming ? "## Upcoming conditional access" : "### Historical policy");
  expect(md).toContain("up to 90 days initially");
  const api = await (await request.get("/api/v1/visa/CN/UY")).json();
  expect(api).toMatchObject({
    status: isUpcoming ? "visa_required" : "unknown",
    evidenceLevel: isUpcoming ? "exact" : "conditional",
    supportsCurrentStatus: isUpcoming,
    conditional: expect.arrayContaining([expect.objectContaining({ effectiveFrom: "2027-01-01", possibleStatuses: ["visa_free", "visa_required"] })]),
  });
  expect(Boolean(api.upcomingConditional?.length)).toBe(isUpcoming);
});
