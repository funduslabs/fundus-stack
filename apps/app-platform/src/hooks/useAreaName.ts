import { useLocation } from "@tanstack/react-router";
import { ORGANIZATION_PATH } from "../constants/ORGANIZATION_PATH.ts";
import { isActivePath } from "../services/isActivePath.ts";
import { useFocusedProduct } from "./useFocusedProduct.ts";
import { useHost } from "./useHost.ts";
import { useUnavailableModule } from "./useUnavailableModule.ts";

/**
 * The name of what the top bar has selected: the product, "Organization" or "All products".
 *
 * @returns The name.
 */
export function useAreaName(): string {
  const { i18n } = useHost();
  const focused = useFocusedProduct();
  const unavailableHere = useUnavailableModule();
  const current = focused ?? unavailableHere;
  const pathname = useLocation({ select: (location) => location.pathname });
  if (current) return current.name;
  return i18n.t(isActivePath(pathname, ORGANIZATION_PATH) ? "shell.organization" : "shell.allProducts");
}
