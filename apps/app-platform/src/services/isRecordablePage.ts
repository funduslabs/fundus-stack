import { hasRecordingMarks } from "@fundusstack/module-sdk/host";
import type { IIsRecordablePageArgs } from "../interfaces/IIsRecordablePageArgs.ts";

/**
 * Whether the screen may be recorded while a page is shown: a page of the
 * host, or of a ready module that says it sets the marks. Never an address no
 * page has, a module of a customer, or a page whose route or a route above it
 * has `NEVER_RECORDED_PAGE`.
 *
 * @param args The routes of the page and the modules.
 * @returns Whether it may; `false` whenever something is not known.
 */
export function isRecordablePage({ routes, modules }: IIsRecordablePageArgs): boolean {
  const page = routes.at(-1);
  if (page === undefined || page.fullPath.endsWith("$")) return false;
  if (routes.some(({ options }) => isNeverRecorded(options.staticData))) return false;
  const [, slug = ""] = page.fullPath.split("/");
  const module = modules.find((state) => state.module.slug === slug);
  return module === undefined || (module.status === "ready" && hasRecordingMarks(module.configuration));
}

/** Whether the static data of a route is `NEVER_RECORDED_PAGE`. */
function isNeverRecorded(staticData: unknown): boolean {
  return (
    typeof staticData === "object" &&
    staticData !== null &&
    "isNeverRecorded" in staticData &&
    staticData.isNeverRecorded !== false
  );
}
