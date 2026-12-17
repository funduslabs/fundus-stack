import { isOwnOriginPath } from "@fundusstack/module-sdk/host";
import type { IAuthorizedApplicationsPage } from "../interfaces/IAuthorizedApplicationsPage.ts";

/**
 * The path of the page after `page`, if the platform names one on its own origin.
 *
 * @param page The page read last.
 * @returns The path, or `undefined` on the last page.
 */
export function nextApplicationsPageOf(page: IAuthorizedApplicationsPage): string | undefined {
  const next = page.links?.next;
  return typeof next === "string" && isOwnOriginPath(next) ? next : undefined;
}
