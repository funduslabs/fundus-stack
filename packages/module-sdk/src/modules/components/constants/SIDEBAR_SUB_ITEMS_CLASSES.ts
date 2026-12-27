/**
 * Look of the sub-items of a `SidebarItem`: their labels start where the
 * label of the entry does, beside a line below the middle of its icon. A
 * short straight line leads from it to the middle of each sub-item; at the
 * last one, half an item (`bottom-4.5`) above the end, the line stops.
 */
export const SIDEBAR_SUB_ITEMS_CLASSES =
  "relative flex flex-col gap-0.5 pt-0.5 pl-7.5 before:pointer-events-none before:absolute before:top-1 before:bottom-4.5 before:left-[21px] before:w-px before:bg-border-strong *:relative *:before:pointer-events-none *:before:absolute *:before:top-1/2 *:before:-left-[9px] *:before:h-px *:before:w-[9px] *:before:bg-border-strong";
