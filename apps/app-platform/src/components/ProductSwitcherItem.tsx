import { DropdownMenuItem } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { useFocusProduct } from "../hooks/useFocusProduct.ts";
import { useHost } from "../hooks/useHost.ts";
import type { IProductSwitcherItemProps } from "../interfaces/IProductSwitcherItemProps.ts";

/**
 * An entry of the product switcher: a module, which it focuses and opens,
 * or "All products", which ends the focus and opens the overview.
 *
 * @param props See {@link IProductSwitcherItemProps}.
 * @returns The menu item.
 */
export function ProductSwitcherItem({ module, isCurrent }: IProductSwitcherItemProps): JSX.Element {
  const { i18n } = useHost();
  const focus = useFocusProduct();
  const navigate = useNavigate();
  function handleSelect(): void {
    focus(module?.slug);
    void navigate({ to: module === undefined ? "/" : `/${module.slug}` });
  }
  return (
    <DropdownMenuItem onSelect={handleSelect} aria-current={isCurrent ? "page" : undefined}>
      {module === undefined ? (
        i18n.fixed("shell.allProducts")
      ) : (
        <span className="flex-1 truncate">{module.name}</span>
      )}
    </DropdownMenuItem>
  );
}
