import { Slot } from "radix-ui";
import { type JSX, useContext } from "react";
import type { ISidebarItemPartProps } from "../interfaces/ISidebarItemPartProps.ts";
import type { ISidebarItemProps } from "../interfaces/ISidebarItemProps.ts";
import { SidebarInListContext } from "../providers/SidebarInListContext.ts";
import { sidebarItemProps } from "../services/sidebarItemProps.ts";

/** A list item inside a `SidebarGroup`, a plain box elsewhere (e.g. the footer). */
function SidebarItemWrapper({ children }: ISidebarItemPartProps): JSX.Element {
  return useContext(SidebarInListContext) ? <li>{children}</li> : <div>{children}</div>;
}

/** The count at the end of a `SidebarItem`. */
function SidebarItemCount({ children }: ISidebarItemPartProps): JSX.Element | null {
  if (children === undefined) return null;
  return <span className="ml-auto shrink-0 text-sm font-normal text-fg-muted tabular-nums">{children}</span>;
}

/**
 * One navigation entry. Renders a link with `href`, a button without, to
 * which `Slot` passes the props on.
 *
 * @param props See {@link ISidebarItemProps}.
 * @returns The entry, with its icon, label and count.
 */
export function SidebarItem({
  icon,
  isActive = false,
  count,
  asChild = false,
  className,
  children,
  ...props
}: ISidebarItemProps): JSX.Element {
  const shared = sidebarItemProps(isActive, className, props);
  if (asChild) {
    return (
      <SidebarItemWrapper>
        <Slot.Root {...shared}>
          {icon}
          <Slot.Slottable>{children}</Slot.Slottable>
          <SidebarItemCount>{count}</SidebarItemCount>
        </Slot.Root>
      </SidebarItemWrapper>
    );
  }
  const content = (
    <>
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <SidebarItemCount>{count}</SidebarItemCount>
    </>
  );
  return (
    <SidebarItemWrapper>
      {props.href === undefined ? (
        <Slot.Root {...shared}>
          <button type="button">{content}</button>
        </Slot.Root>
      ) : (
        <a {...shared}>{content}</a>
      )}
    </SidebarItemWrapper>
  );
}
