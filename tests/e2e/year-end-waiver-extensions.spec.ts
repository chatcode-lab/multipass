import { expect, test } from "@playwright/test";

const cases = [
  ["/china-brazil-visa-free", "CN/BR", "pass426-br-china-ordinary-passport-vivis-waiver-through-2028", "Brazilian visitor visa waiver extended through 2028", "2027-01-01", "2028-12-31"],
  ["/china-philippines-visa-free", "CN/PH", "pass426-ph-china-14-day-visa-free-through-january-2028", "Philippine 14-day waiver extended to January 2028", "2027-01-16", "2028-01-15"],
  ["/poland-belarus-visa-free", "PL/BY", "pass426-by-european-ordinary-passport-waiver-2027", "Belarus land-border visa waiver through 2027", "2027-01-01", "2027-12-31"],
] as const;

for (const [path, pair, id, label, effectiveFrom, effectiveTo] of cases) {
  test(`waiver continuation is visible in all representations for ${pair}`, async ({ page, request }) => {
    test.skip(new Date().toISOString().slice(0, 10) > effectiveTo, "Waiver continuation has expired.");
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".visa-relation-hero .status-pill")).toHaveText("Visa-free");
    await expect(page.locator(".evidence-timeline")).toContainText(label);
    const markdown = await request.get(`${path}.md`);
    expect(await markdown.text()).toContain(label);
    const api = await request.get(`/api/v1/visa/${pair}`);
    expect(await api.json()).toMatchObject({
      status: "visa_free",
      supportsCurrentStatus: true,
      policies: expect.arrayContaining([expect.objectContaining({ id, effectiveFrom, effectiveTo })]),
    });
  });
}
