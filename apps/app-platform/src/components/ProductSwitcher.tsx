import {
  AppShellTopBarItem,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  FlipText,
} from "@fundusstack/module-sdk/components";
import { useLocation } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import type { JSX } from "react";
import { ORGANIZATION_PATH } from "../constants/ORGANIZATION_PATH.ts";
import { useAreaName } from "../hooks/useAreaName.ts";
import { useFocusedProduct } from "../hooks/useFocusedProduct.ts";
import { useHost } from "../hooks/useHost.ts";
import { useOpenModules } from "../hooks/useOpenModules.ts";
import { useUnavailableModule } from "../hooks/useUnavailableModule.ts";
import { isActivePath } from "../services/isActivePath.ts";
import { ProductSwitcherItem } from "./ProductSwitcherItem.tsx";

/**
 * The product switcher in the top bar, after the organization menu: the
 * module it focused (`ProductFocusProvider`), "All products" or, in the organization's area,
 * "Organization"; its menu lists "All products" (the overview) and every
 * module the user can open, by name. A module the host could not load is
 * named while its page is open, but not listed.
 *
 * @returns The switcher.
 */
export function ProductSwitcher(): JSX.Element {
  const { i18n } = useHost();
  // A module that could not be loaded is selected while its page is open; it cannot be focused.
  const focused = useFocusedProduct();
  const unavailableHere = useUnavailableModule();
  const current = focused ?? unavailableHere;
  const pathname = useLocation({ select: (location) => location.pathname });
  const isOrganization = isActivePath(pathname, ORGANIZATION_PATH);
  const area = useAreaName();
  const modules = useOpenModules().toSorted((a, b) => a.name.localeCompare(b.name, i18n.language));
  // Where the label's entry stands in the menu, so it turns towards it: the organization's area
  // (from the menu left of it) above "All products", the modules below in the menu's order.
  const moduleIndex = modules.findIndex((module) => module.slug === current?.slug);
  const order = current ? moduleIndex + 1 : isOrganization ? -1 : 0;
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
        <ProductSwitcherItem module={undefined} isCurrent={current === undefined && !isOrganization} />
        {modules.length > 0 && <DropdownMenuSeparator />}
        {modules.map((module) => (
          <ProductSwitcherItem key={module.slug} module={module} isCurrent={current?.slug === module.slug} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
