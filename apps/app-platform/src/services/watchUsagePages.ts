import type { IUsageRoute } from "@fundusstack/module-sdk/host";
import type { IWatchUsagePagesArgs } from "../interfaces/IWatchUsagePagesArgs.ts";
import { isRecordablePage } from "./isRecordablePage.ts";
import { routePatternOf } from "./routePatternOf.ts";

/**
 * Reports the pages of the console as usage events: the router announces a
 * page before it renders it, and the page counts as viewed once it is on
 * the screen. Only the pattern of the route leaves this function. A change
 * of only the query or the hash is no new page, nor is the screen that says
 * that a module is loading. Whether the screen may be recorded is known
 * with the announcement (`isRecordablePage`), so a recording can stop in time.
 *
 * @param args The router, the store of usage events and the modules.
 */
export function watchUsagePages({ router, usage, modules, isLoading }: IWatchUsagePagesArgs): void {
  let announced = "";
  let shown = "";
  /** The page at an address, as usage events know it. */
  function pageAt(pathname: string): IUsageRoute {
    const [matched] = router.getMatchedRoutes(pathname);
    const route = routePatternOf(matched.at(-1)?.fullPath ?? "/");
    const [, first = ""] = route.split("/");
    const isModule = modules().some(({ module }) => module.slug === first);
    return {
      slug: isModule ? first : "platform",
      route,
      isRecordable: isRecordablePage({ routes: matched, modules: modules() }),
    };
  }
  router.subscribe("onBeforeLoad", ({ toLocation: { pathname } }) => {
    const page = pageAt(pathname);
    // The first page of a module has the same address before and after the module arrived.
    const key = `${page.route} ${pathname} ${page.isRecordable}`;
    if (key === announced) return;
    announced = key;
    usage.announcePage(page);
  });
  router.subscribe("onRendered", ({ toLocation: { pathname } }) => {
    const page = pageAt(pathname);
    const key = `${page.route} ${pathname}`;
    if (key === shown || isLoading(page.slug)) return;
    shown = key;
    usage.showPage(page);
  });
}
