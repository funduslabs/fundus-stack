import type { IUsageRoute } from "@fundusstack/module-sdk/host";
import type { IWatchUsagePagesArgs } from "../interfaces/IWatchUsagePagesArgs.ts";
import { routePatternOf } from "./routePatternOf.ts";

/**
 * Reports the pages of the console as usage events: the router announces a
 * page before it renders it, and the page counts as viewed once it is on
 * the screen. Only the pattern of the route leaves this function. A change
 * of only the query or the hash is no new page, nor is the screen that says
 * that a module is loading.
 *
 * @param args The router, the store of usage events and the modules.
 */
export function watchUsagePages({ router, usage, isModule, isLoading }: IWatchUsagePagesArgs): void {
  let announced = "";
  let shown = "";
  /** The page at an address, as usage events know it. */
  function pageAt(pathname: string): IUsageRoute {
    const [matched] = router.getMatchedRoutes(pathname);
    const route = routePatternOf(matched.at(-1)?.fullPath ?? "/");
    const [, first = ""] = route.split("/");
    // No page says yet that its personal data is marked, so none may be recorded.
    return { slug: isModule(first) ? first : "platform", route, isRecordable: false };
  }
  router.subscribe("onBeforeLoad", ({ toLocation: { pathname } }) => {
    const page = pageAt(pathname);
    const key = `${page.route} ${pathname}`;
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
