import {
  AppShellTopBarItem,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  FlipText,
} from "@fundusstack/ui";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useHost } from "../providers/HostProvider.tsx";
import { useFocusedProduct, useFocusProduct } from "../providers/ProductFocusProvider.tsx";
import {
  isActivePath,
  ORGANIZATION_PATH,
  useOpenModules,
  useUnavailableModule,
} from "../hooks/useCurrentModule.ts";

/**
 * The product switcher in the top bar, after the organization menu: the
 * module it focused (`ProductFocus.tsx`), "All products" or, in the organization's area,
 * "Organization"; its menu lists "All products" (the overview) and every
 * module the user can open, by name. A module the host could not load is
 * named while its page is open, but not listed.
 */
export function ProductSwitcher() {
  const { i18n } = useHost();
  // A module that could not be loaded is selected while its page is open; it cannot be focused.
  const focused = useFocusedProduct();
  const unavailableHere = useUnavailableModule();
  const current = focused ?? unavailableHere;
  const focus = useFocusProduct();
  const navigate = useNavigate();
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
        <DropdownMenuItem
          onSelect={() => {
            focus(undefined);
            void navigate({ to: "/" });
          }}
          aria-current={current === undefined && !isOrganization ? "page" : undefined}
        >
          {i18n.t("shell.allProducts")}
        </DropdownMenuItem>
        {modules.length > 0 && <DropdownMenuSeparator />}
        {modules.map((module) => (
          <DropdownMenuItem
            key={module.slug}
            onSelect={() => {
              focus(module.slug);
              void navigate({ to: `/${module.slug}` });
            }}
            aria-current={current?.slug === module.slug ? "page" : undefined}
          >
            <span className="flex-1 truncate">{module.name}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The name of what the top bar has selected: the product, "Organization" or "All products". */
function useAreaName(): string {
  const { i18n } = useHost();
  const focused = useFocusedProduct();
  const unavailableHere = useUnavailableModule();
  const current = focused ?? unavailableHere;
  const pathname = useLocation({ select: (location) => location.pathname });
  if (current) return current.name;
  return i18n.t(isActivePath(pathname, ORGANIZATION_PATH) ? "shell.organization" : "shell.allProducts");
}

/** The area's name as text, e.g. the title of the mobile navigation drawer. */
export function AreaName() {
  return useAreaName();
}
