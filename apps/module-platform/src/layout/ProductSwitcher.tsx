import {
  Avatar,
  Badge,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@funduslabs/ui";
import { useNavigate } from "@tanstack/react-router";
import { ChevronsUpDown } from "lucide-react";
import { useHost } from "../host/HostContext.tsx";
import { useCurrentProduct } from "./useCurrentProduct.ts";

/**
 * The product switcher at the top of the sidebar: the tenant's name and
 * the current product; its menu lists the home page and every product the
 * user may use, those the host could not load marked as unavailable.
 */
export function ProductSwitcher() {
  const { i18n, session, loaded, unavailable } = useHost();
  const current = useCurrentProduct();
  const navigate = useNavigate();
  const products = [
    ...loaded.map(({ product }) => ({ product, available: true })),
    ...unavailable.map(({ product }) => ({ product, available: false })),
  ].toSorted((a, b) => i18n.pick(a.product.name).localeCompare(i18n.pick(b.product.name), i18n.language));
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={i18n.t("shell.switchProduct")}
        className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 text-start hover:bg-hover focus-ring"
      >
        <Avatar name={session.tenant.name} shape="square" size="md" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold" data-testid="tenant-name">
            {session.tenant.name}
          </span>
          <span className="truncate text-sm text-fg-muted">
            {current ? i18n.pick(current.name) : i18n.t("shell.home")}
          </span>
        </span>
        <ChevronsUpDown className="size-3.5 text-fg-subtle" aria-hidden="true" />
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
