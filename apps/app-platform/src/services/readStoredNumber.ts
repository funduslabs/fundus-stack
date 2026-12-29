import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";

/**
 * A number kept in this browser, such as the width of a panel.
 *
 * @param key The key in `localStorage`.
 * @returns The number, `undefined` when there is none; an error when storage is switched off.
 */
export function readStoredNumber(key: string): IResult<number | undefined, unknown> {
  try {
    const stored = Number(localStorage.getItem(key) ?? Number.NaN);
    return ok(Number.isFinite(stored) ? stored : undefined);
  } catch (error) {
    return err(error);
  }
}
