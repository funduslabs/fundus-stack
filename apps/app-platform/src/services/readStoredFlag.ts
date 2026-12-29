import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";

/**
 * A choice between on and off kept in this browser.
 *
 * @param key The key in `localStorage`.
 * @returns Whether it is on, off when it was never made; an error when storage is switched off.
 */
export function readStoredFlag(key: string): IResult<boolean, unknown> {
  try {
    return ok(localStorage.getItem(key) === "true");
  } catch (error) {
    return err(error);
  }
}
