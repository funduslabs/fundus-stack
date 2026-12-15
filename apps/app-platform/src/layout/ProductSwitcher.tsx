import {
  AppShellTopBarItem,
  Badge,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  FlipText,
} from "@fundusstack/ui";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { Fragment } from "react";
import type { HostProduct } from "../bootstrap/interfaces.ts";
import { useHost } from "../host/HostContext.tsx";
import { useFocusedProduct, useFocusProduct } from "./ProductFocus.tsx";
import { isActivePath, ORGANIZATION_PATH, useUnavailableProduct } from "./useCurrentProduct.ts";

/**
 * The product switcher in the top bar, after the organization menu: the
 * product it focused (`ProductFocus.tsx`), "All products" or, in the organization's area,
 * "Organization"; its menu lists "All products" (the overview) and every
 * product the user may use by name, those the host could not load marked
 * as unavailable and listed last, after a line of their own.
 */
export function ProductSwitcher() {
  const { i18n, loaded, unavailable } = useHost();
  // A product that could not be loaded is selected while its page is open; it cannot be focused.
  const focused = useFocusedProduct();
  const unavailableHere = useUnavailableProduct();
  const current = focused ?? unavailableHere;
  const focus = useFocusProduct();
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  const isOrganization = isActivePath(pathname, ORGANIZATION_PATH);
  const area = useAreaName();
  const byName = (a: { product: HostProduct }, b: { product: HostProduct }) =>
    i18n.pick(a.product.name).localeCompare(i18n.pick(b.product.name), i18n.language);
  // The products the user can open first; those the host could not load below, after a line of their own.
  const groups = [
    loaded.map(({ product }) => ({ product, available: true })).toSorted(byName),
    unavailable.map(({ product }) => ({ product, available: false })).toSorted(byName),
  ].filter((group) => group.length > 0);
  // Where the label's entry stands in the menu, so it turns towards it: the organization's area
  // (from the menu left of it) above "All products", the products below in the menu's order.
  const productIndex = groups.flat().findIndex((entry) => entry.product.slug === current?.slug);
  const order = current ? productIndex + 1 : isOrganization ? -1 : 0;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <AppShellTopBarItem aria-label={i18n.t("shell.switchProduct", { area })} className="shrink">
          {/* Name and chevron turn like a rotating number plate when another product is selected. */}
          <FlipText value={area} order={order} className="gap-0.5">
            <span className="truncate">{area}</span>
            <ChevronDown className="size-3.5 shrink-0 text-fg-subtle" aria-hidden="true" />
          </FlipText>
        </AppShellTopBarItem>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuItem
          onSelect={() => {
            focus(undefined);
            void navigate({ to: "/" });
          }}
          aria-current={current === undefined && !isOrganization ? "page" : undefined}
        >
          {i18n.t("shell.allProducts")}
        </DropdownMenuItem>
        {groups.map((group) => (
          <Fragment key={group[0]?.available ? "available" : "unavailable"}>
            <DropdownMenuSeparator />
            {group.map(({ product, available }) => (
              <DropdownMenuItem
                key={product.slug}
                onSelect={() => {
                  if (available) focus(product.slug);
                  void navigate({ to: `/${product.slug}` });
                }}
                aria-current={current?.slug === product.slug ? "page" : undefined}
              >
                <span className="flex-1 truncate">{i18n.pick(product.name)}</span>
                {!available && <Badge tone="warning">{i18n.t("shell.unavailable")}</Badge>}
              </DropdownMenuItem>
            ))}
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The name of what the top bar has selected: the product, "Organization" or "All products". */
function useAreaName(): string {
  const { i18n } = useHost();
  const focused = useFocusedProduct();
  const unavailableHere = useUnavailableProduct();
  const current = focused ?? unavailableHere;
  const pathname = useLocation({ select: (location) => location.pathname });
  if (current) return i18n.pick(current.name);
  return i18n.t(isActivePath(pathname, ORGANIZATION_PATH) ? "shell.organization" : "shell.allProducts");
}

/** The area's name as text, e.g. the title of the mobile navigation drawer. */
export function AreaName() {
  return useAreaName();
}
