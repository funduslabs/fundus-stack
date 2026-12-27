import { ChevronRight } from "lucide-react";
import { Slot } from "radix-ui";
import { type JSX, useContext } from "react";
import type { ISidebarItemEndProps } from "../interfaces/ISidebarItemEndProps.ts";
import type { ISidebarItemProps } from "../interfaces/ISidebarItemProps.ts";
import type { ISidebarItemWrapperProps } from "../interfaces/ISidebarItemWrapperProps.ts";
import { SidebarInListContext } from "../providers/SidebarInListContext.ts";
import { cn } from "../services/cn.ts";
import { sidebarItemProps } from "../services/sidebarItemProps.ts";
import { SidebarSubItems } from "./SidebarSubItems.tsx";

/** A list item inside a `SidebarGroup`, a plain box elsewhere (e.g. the footer), with the sub-items below the entry. */
function SidebarItemWrapper({ items, isOpen, children }: ISidebarItemWrapperProps): JSX.Element {
  const Wrapper = useContext(SidebarInListContext) ? "li" : "div";
  return (
    <Wrapper>
      {children}
      {items !== undefined && <SidebarSubItems isOpen={isOpen}>{items}</SidebarSubItems>}
    </Wrapper>
  );
}

/** The end of a `SidebarItem`: its count, and a chevron that turns down while its sub-items show. */
function SidebarItemEnd({ count, isExpandable, isOpen }: ISidebarItemEndProps): JSX.Element | null {
  if (count === undefined && !isExpandable) return null;
  return (
    <span className="ml-auto flex shrink-0 items-center gap-1.5 text-sm font-normal text-fg-muted tabular-nums">
      {count}
      {isExpandable && (
        <ChevronRight
          aria-hidden="true"
          className={cn("-mr-0.5 size-3.5! transition-transform duration-150", isOpen && "rotate-90")}
        />
      )}
    </span>
  );
}

/**
 * One navigation entry. Renders a link with `href`, a button without, to
 * which `Slot` passes the props on.
 *
 * @param props See {@link ISidebarItemProps}.
 * @returns The entry, with its icon, label, count and sub-items, for which it has a chevron.
 */
export function SidebarItem({
  icon,
  isActive = false,
  count,
  items,
  isOpen = false,
  asChild = false,
  className,
  children,
  ...props
}: ISidebarItemProps): JSX.Element {
  const isExpandable = items !== undefined;
  const expanded = isExpandable ? isOpen : undefined;
  const shared = sidebarItemProps(isActive, className, { "aria-expanded": expanded, ...props });
  const end = <SidebarItemEnd count={count} isExpandable={isExpandable} isOpen={isOpen} />;
  const content = (
    <>
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {end}
    </>
  );
  return (
    <SidebarItemWrapper items={items} isOpen={isOpen}>
      {asChild && (
        <Slot.Root {...shared}>
          {icon}
          <Slot.Slottable>{children}</Slot.Slottable>
          {end}
        </Slot.Root>
      )}
      {!asChild && props.href !== undefined && <a {...shared}>{content}</a>}
      {!asChild && props.href === undefined && (
        <Slot.Root {...shared}>
          <button type="button">{content}</button>
        </Slot.Root>
      )}
    </SidebarItemWrapper>
  );
}
