import { ChevronRight } from "lucide-react";
import { Collapsible } from "radix-ui";
import { type JSX, useId } from "react";
import { SIDEBAR_GROUP_LABEL_CLASSES } from "../constants/SIDEBAR_GROUP_LABEL_CLASSES.ts";
import type { ISidebarGroupLabelProps } from "../interfaces/ISidebarGroupLabelProps.ts";
import type { ISidebarGroupListProps } from "../interfaces/ISidebarGroupListProps.ts";
import type { ISidebarGroupProps } from "../interfaces/ISidebarGroupProps.ts";
import { SidebarInListContext } from "../providers/SidebarInListContext.ts";
import { cn } from "../services/cn.ts";

/** The items of a `SidebarGroup`, as a list. */
function SidebarGroupList({ labelledBy, children }: ISidebarGroupListProps): JSX.Element {
  return (
    <SidebarInListContext.Provider value={true}>
      <ul aria-labelledby={labelledBy} className="flex flex-col gap-0.5">
        {children}
      </ul>
    </SidebarInListContext.Provider>
  );
}

/** The label row of a collapsible `SidebarGroup`: the label opens and closes the group. */
function SidebarGroupTrigger({ labelId, label, actions }: ISidebarGroupLabelProps): JSX.Element {
  return (
    <div className="group/label flex items-center">
      <Collapsible.Trigger
        id={labelId}
        className={cn(
          SIDEBAR_GROUP_LABEL_CLASSES,
          "group rounded-md text-start hover:text-fg focus-ring-inset",
        )}
      >
        {label}
        <ChevronRight
          aria-hidden="true"
          className="size-3.5 transition-transform duration-150 group-data-[state=open]:rotate-90"
        />
      </Collapsible.Trigger>
      {actions}
    </div>
  );
}

/**
 * A titled group of `SidebarItem`s, which may collapse.
 *
 * @param props See {@link ISidebarGroupProps}.
 * @returns The group, with its label row and the list of items.
 */
export function SidebarGroup({
  label,
  isCollapsible = false,
  defaultOpen = true,
  actions,
  className,
  children,
  ...props
}: ISidebarGroupProps): JSX.Element {
  const labelId = useId();
  const list = <SidebarGroupList labelledBy={label ? labelId : undefined}>{children}</SidebarGroupList>;
  if (isCollapsible && label) {
    return (
      <Collapsible.Root defaultOpen={defaultOpen} asChild>
        <div data-slot="sidebar-group" className={cn("flex flex-col gap-1", className)} {...props}>
          <SidebarGroupTrigger labelId={labelId} label={label} actions={actions} />
          <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapse-up data-[state=open]:animate-collapse-down">
            {list}
          </Collapsible.Content>
        </div>
      </Collapsible.Root>
    );
  }
  return (
    <div data-slot="sidebar-group" className={cn("flex flex-col gap-1", className)} {...props}>
      {label && (
        <div className="flex items-center">
          <div id={labelId} className={SIDEBAR_GROUP_LABEL_CLASSES}>
            {label}
          </div>
          {actions}
        </div>
      )}
      {list}
    </div>
  );
}
