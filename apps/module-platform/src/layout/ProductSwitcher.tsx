import {
  Badge,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@funduslabs/ui";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { ChevronsUpDown } from "lucide-react";
import { useHost } from "../host/HostContext.tsx";
import { isActivePath, ORGANIZATION_PATH, useCurrentProduct } from "./useCurrentProduct.ts";

/**
 * The product switcher in the top bar, after the organization menu: the
 * current product, "Home" or, in the organization's area, "Organization";
 * its menu lists the home page and every product the user may use, those
 * the host could not load marked as unavailable.
 */
export function ProductSwitcher() {
  const { i18n, loaded, unavailable } = useHost();
  const current = useCurrentProduct();
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  const area = current
    ? i18n.pick(current.name)
    : i18n.t(isActivePath(pathname, ORGANIZATION_PATH) ? "shell.organization" : "shell.home");
  const products = [
    ...loaded.map(({ product }) => ({ product, available: true })),
    ...unavailable.map(({ product }) => ({ product, available: false })),
  ].toSorted((a, b) => i18n.pick(a.product.name).localeCompare(i18n.pick(b.product.name), i18n.language));
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={i18n.t("shell.switchProduct")}
        className="flex h-8 min-w-0 items-center gap-2 rounded-md px-1.5 text-start text-base hover:bg-hover focus-ring"
      >
        <span className="truncate">{area}</span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-fg-subtle" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuItem onSelect={() => void navigate({ to: "/" })}>
          {i18n.t("shell.home")}
        </DropdownMenuItem>
        {products.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>{i18n.t("shell.products")}</DropdownMenuLabel>
            {products.map(({ product, available }) => (
              <DropdownMenuItem
                key={product.slug}
                onSelect={() => void navigate({ to: `/${product.slug}` })}
                aria-current={current?.slug === product.slug ? "page" : undefined}
              >
                <span className="flex-1 truncate">{i18n.pick(product.name)}</span>
                {!available && <Badge tone="warning">{i18n.t("shell.unavailable")}</Badge>}
              </DropdownMenuItem>
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
