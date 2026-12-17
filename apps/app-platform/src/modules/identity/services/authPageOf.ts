import { AUTH_PAGES } from "../constants/AUTH_PAGES.ts";
import { AUTH_PATHS } from "../constants/AUTH_PATHS.ts";
import type { IAuthPage } from "../interfaces/IAuthPage.ts";

/**
 * Which screen without the console a path is, if any; a trailing slash is
 * the same path.
 *
 * @param pathname The path of the address, e.g. `/consent/`.
 * @returns The screen, or `undefined` for every other path.
 */
export function authPageOf(pathname: string): IAuthPage | undefined {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/u, "") : pathname;
  return AUTH_PAGES.find((page) => AUTH_PATHS[page] === path);
}
