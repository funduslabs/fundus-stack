import { ORGANIZATION_SETTINGS_PATH } from "../constants/ORGANIZATION_SETTINGS_PATH.ts";
import { PRODUCT_SETTINGS_PATH } from "../constants/PRODUCT_SETTINGS_PATH.ts";
import { isActivePath } from "./isActivePath.ts";

/** Pages whose addresses below them only scroll to a section. */
const PAGES_WITH_SECTIONS = [ORGANIZATION_SETTINGS_PATH, PRODUCT_SETTINGS_PATH] as const;

/** The path of the page, without the section it is scrolled to. */
function pagePathOf(pathname: string): string {
  return PAGES_WITH_SECTIONS.find((path) => isActivePath(pathname, path)) ?? pathname;
}

/**
 * Whether a navigation leaves the page; another search, hash or section of the same page does not.
 *
 * @param navigation Where it starts and where it goes.
 * @returns `true` if the page changes.
 */
export function isOtherPage(navigation: {
  readonly current: { readonly pathname: string };
  readonly next: { readonly pathname: string };
}): boolean {
  return pagePathOf(navigation.current.pathname) !== pagePathOf(navigation.next.pathname);
}
