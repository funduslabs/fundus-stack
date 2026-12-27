import { Collapsible } from "radix-ui";
import type { JSX } from "react";
import { SIDEBAR_SUB_ITEMS_CLASSES } from "../constants/SIDEBAR_SUB_ITEMS_CLASSES.ts";
import type { ISidebarSubItemsProps } from "../interfaces/ISidebarSubItemsProps.ts";
import { SidebarInListContext } from "../providers/SidebarInListContext.ts";

/**
 * The sub-items of a `SidebarItem`, inset so that their labels start where
 * the label of the entry does, beside a line below its icon.
 *
 * @param props See {@link ISidebarSubItemsProps}.
 * @returns The list, which slides open and closed.
 */
export function SidebarSubItems({ isOpen, children }: ISidebarSubItemsProps): JSX.Element {
  return (
    <Collapsible.Root open={isOpen}>
      <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapse-up data-[state=open]:animate-collapse-down">
        <SidebarInListContext.Provider value={true}>
          <ul data-slot="sidebar-sub-items" className={SIDEBAR_SUB_ITEMS_CLASSES}>
            {children}
          </ul>
        </SidebarInListContext.Provider>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}
