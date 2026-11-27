/** Styles shared by every floating list: menus, selects, comboboxes, command palette. */

export const menuContentClasses = [
  "panel-sheen z-50 min-w-52 overflow-hidden rounded-lg border border-border bg-surface-raised p-1.5 text-fg shadow-popover",
  "origin-(--radix-popper-transform-origin) data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out",
].join(" ");

/** Item look without state selectors, for lists that mark state differently (cmdk). */
export const menuItemBaseClasses = [
  "relative flex h-9 w-full cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 text-base text-fg outline-none",
  "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-muted",
].join(" ");

/** Radix items: `data-highlighted` and `data-disabled` are present only when true. */
export const menuItemClasses = `${menuItemBaseClasses} data-highlighted:bg-hover data-disabled:pointer-events-none data-disabled:cursor-default data-disabled:opacity-50`;

export const menuDangerItemClasses =
  "text-danger-fg data-highlighted:bg-danger-subtle [&_svg]:text-danger-fg";

export const menuLabelClasses = "label-caps px-2.5 pt-2.5 pb-1";

export const menuSeparatorClasses =
  "-mx-1.5 my-1.5 h-px bg-(--fui-engrave) shadow-[0_1px_0_0_var(--fui-lip)]";

export const menuShortcutClasses = "ml-auto pl-4 text-sm tracking-wide text-fg-muted";
