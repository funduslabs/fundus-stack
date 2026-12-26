/**
 * Look of a `SidebarItem`. The current page is a key on the chassis: lighter
 * fill, strong border, full-strength text and icon, and a bar in the accent
 * along its left edge, clipped to the rounded corners.
 */
export const SIDEBAR_ITEM_CLASSES =
  "relative flex h-9 w-full min-w-0 items-center gap-3 overflow-hidden rounded-lg border border-transparent px-3 text-start text-base font-medium text-fg-muted transition-[background-color,color,box-shadow,scale] duration-100 hover:bg-hover hover:text-fg active:scale-[0.99] active:bg-active focus-ring-inset aria-[current=page]:border-border-strong aria-[current=page]:bg-surface aria-[current=page]:text-fg aria-[current=page]:before:absolute aria-[current=page]:before:inset-y-0 aria-[current=page]:before:left-0 aria-[current=page]:before:w-[3px] aria-[current=page]:before:bg-accent [&_svg]:size-[1.125rem] [&_svg]:shrink-0 [&_svg]:text-fg-muted aria-[current=page]:[&_svg]:text-fg";
