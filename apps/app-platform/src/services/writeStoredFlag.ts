import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";

/**
 * Keeps a choice between on and off in this browser.
 *
 * @param key The key in `localStorage`.
 * @param isOn Whether it is on.
 * @returns Nothing, or an error when storage is full or switched off.
 */
export function writeStoredFlag(key: string, isOn: boolean): IResult<void, unknown> {
  try {
    localStorage.setItem(key, String(isOn));
    return ok(undefined);
  } catch (error) {
    return err(error);
  }
}
