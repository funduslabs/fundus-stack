import type { IHostModule } from "../interfaces/IHostModule.ts";
import { currentPathOf } from "../services/currentPathOf.ts";
import { hostNavigationOf } from "../services/hostNavigationOf.ts";
import { useHost } from "./useHost.ts";
import { useModuleNavigation } from "./useModuleNavigation.ts";
import { useOrganizationNavigation } from "./useOrganizationNavigation.ts";
import { useSettingsSubPages } from "./useSettingsSubPages.ts";

/**
 * The path of the sidebar's current entry: only the most specific one, even
 * where one entry's path lies below another's.
 *
 * @param pathname The path of the page.
 * @param products The products whose navigation the sidebar shows; `undefined` in the organization's area.
 * @returns The path, or `undefined` without a current entry.
 */
export function useCurrentSidebarPath(
  pathname: string,
  products: readonly IHostModule[] | undefined,
): string | undefined {
  const { permissions } = useHost().session;
  const navigationOf = useModuleNavigation();
  const settings = useSettingsSubPages();
  const organization = useOrganizationNavigation();
  const pages = products === undefined ? organization : hostNavigationOf("main", permissions);
  const below =
    products === undefined
      ? [...settings.organizationSettings, ...settings.productSettings]
      : products.flatMap((product) => navigationOf(product.slug));
  return currentPathOf(
    pathname,
    [...pages, ...below].map(({ path }) => path),
  );
}
