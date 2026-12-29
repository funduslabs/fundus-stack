import { ORGANIZATION_SETTINGS_PATH } from "../constants/ORGANIZATION_SETTINGS_PATH.ts";
import { PRODUCT_SETTINGS_PATH } from "../constants/PRODUCT_SETTINGS_PATH.ts";
import { isActivePath } from "../services/isActivePath.ts";
import { useHasBeen } from "./useHasBeen.ts";

/**
 * The pages with settings whose sub-items the sidebar shows: those the user has opened since the console started.
 *
 * @param pathname The path of the page.
 * @returns The paths of their entries.
 */
export function useExpandedSettings(pathname: string): readonly string[] {
  const hasOpenedOrganization = useHasBeen(isActivePath(pathname, ORGANIZATION_SETTINGS_PATH));
  const hasOpenedProducts = useHasBeen(isActivePath(pathname, PRODUCT_SETTINGS_PATH));
  return [
    ...(hasOpenedOrganization ? [ORGANIZATION_SETTINGS_PATH] : []),
    ...(hasOpenedProducts ? [PRODUCT_SETTINGS_PATH] : []),
  ];
}
