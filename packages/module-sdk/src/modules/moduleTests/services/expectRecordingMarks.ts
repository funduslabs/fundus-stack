import { expect, type Page } from "playwright/test";
import { RECORDING_SELECTORS } from "../../recording/constants/RECORDING_SELECTORS.ts";
import type { IExpectRecordingMarksArgs } from "../interfaces/IExpectRecordingMarksArgs.ts";
import { textsWithoutPlaceholder } from "./textsWithoutPlaceholder.ts";

/**
 * Checks what a recording of the screen would leave readable on the page now:
 * only texts of the translations without an inserted value, and none of the
 * known values of the API. Run it on every story of a module with
 * `hasRecordingMarks`, once its data is on the page.
 *
 * @param page The test's page, with a story open.
 * @param args The translations of the module and the known values.
 */
export async function expectRecordingMarks(page: Page, args: IExpectRecordingMarksArgs): Promise<void> {
  const readable = await page.evaluate(
    ({ fixedText, neverRecord }) =>
      [...document.querySelectorAll(fixedText)]
        .filter((element) => element.closest(neverRecord) === null)
        .map((element) => element.textContent),
    RECORDING_SELECTORS,
  );
  const allowed = textsWithoutPlaceholder(args.translations);
  expect(
    readable.filter((text) => !allowed.has(text)),
    "marked as fixed, but not a text of the translations without an inserted value",
  ).toEqual([]);
  expect(
    readable.filter((text) => args.values.some((value) => text.includes(value))),
    "marked as fixed, but with a value of the API",
  ).toEqual([]);
}
