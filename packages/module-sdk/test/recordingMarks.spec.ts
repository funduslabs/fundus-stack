import { expect, expectRecordingMarks, test } from "@fundusstack/module-sdk/playwright";

const TRANSLATIONS = [
  { server: { delete: "Delete Server", deleteNamed: "Delete {{name}}" }, title: "Payroll" },
];

/** What the check says about a page with this content. */
const check = (page: Parameters<typeof expectRecordingMarks>[0], values: readonly string[]) =>
  expectRecordingMarks(page, { translations: TRANSLATIONS, values });

test("a text of the translations may be readable", async ({ page }) => {
  await page.setContent('<p>Payroll server</p><b data-recording="fixed-text">Delete Server</b>');
  await check(page, ["Payroll server"]);
});

for (const [what, text] of [
  ["a value of the API", "Payroll server"],
  ["a text with an inserted value", "Delete Payroll server"],
  ["a fixed text with a value next to it", "Delete Server <i>Payroll server</i>"],
])
  test(`${what} may not be readable`, async ({ page }) => {
    await page.setContent(`<b data-recording="fixed-text">${text}</b>`);
    await expect(check(page, [])).rejects.toThrow("not a text of the translations");
  });

test("a value of the API that reads like a translation may not be readable", async ({ page }) => {
  await page.setContent('<b data-recording="fixed-text">Payroll</b>');
  await expect(check(page, ["Payroll"])).rejects.toThrow("with a value of the API");
});

test("a value in a part that is never recorded is not readable", async ({ page }) => {
  await page.setContent(
    '<div data-recording="never-record"><b data-recording="fixed-text">Payroll server</b></div>',
  );
  await check(page, ["Payroll server"]);
});
