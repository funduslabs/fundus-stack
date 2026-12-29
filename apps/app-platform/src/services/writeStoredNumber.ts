import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";

/**
 * Keeps a number in this browser.
 *
 * @param key The key in `localStorage`.
 * @param value The number.
 * @returns Nothing, or an error when storage is full or switched off.
 */
export function writeStoredNumber(key: string, value: number): IResult<void, unknown> {
  try {
    localStorage.setItem(key, String(value));
    return ok(undefined);
  } catch (error) {
    return err(error);
  }
}
