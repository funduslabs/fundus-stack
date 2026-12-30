/** Classes of the parts of the calendar of a `DatePicker`, by the names of react-day-picker. */
export const DATE_PICKER_CLASSES = {
  months: "flex",
  month: "grid grid-cols-[auto_1fr_auto] items-center gap-y-2",
  button_previous:
    "inline-flex size-8 items-center justify-center rounded-md text-fg-muted hover:bg-hover hover:text-fg focus-ring aria-disabled:pointer-events-none aria-disabled:opacity-40",
  button_next:
    "inline-flex size-8 items-center justify-center rounded-md text-fg-muted hover:bg-hover hover:text-fg focus-ring aria-disabled:pointer-events-none aria-disabled:opacity-40",
  month_caption: "flex justify-center",
  dropdowns: "relative flex items-center gap-1",
  // The native select lies invisibly over its label, so its list is the one of the operating system.
  dropdown_root:
    "relative inline-flex h-8 items-center rounded-md px-2 hover:bg-hover has-focus-visible:inset-ring-1 has-focus-visible:inset-ring-accent",
  dropdown: "absolute inset-0 w-full cursor-pointer appearance-none opacity-0",
  caption_label:
    "inline-flex items-center gap-1 text-base font-medium text-fg [&_svg]:size-3.5 [&_svg]:text-fg-subtle",
  month_grid: "col-span-3 border-collapse",
  weekday: "h-8 w-9 text-center text-xs font-normal text-fg-muted",
  day: "p-0.5 text-center [&:not([data-selected])>button:enabled:hover]:bg-hover",
  day_button:
    "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-base tabular-nums focus-ring disabled:cursor-not-allowed disabled:opacity-40",
  selected: "[&>button]:bg-primary [&>button]:font-medium [&>button]:text-on-primary",
  today: "[&>button]:inset-ring-1 [&>button]:inset-ring-border-strong",
  outside: "[&:not([data-selected])>button]:text-fg-muted",
} as const;
