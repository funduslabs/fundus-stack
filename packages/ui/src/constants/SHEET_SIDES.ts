/** The position, size and slide animation of a `SheetContent` by the `side` it comes in from. */
export const SHEET_SIDES = {
  right:
    "inset-y-0 right-0 h-full w-[min(100%_-_3rem,var(--sheet-size,26rem))] border-l data-[state=open]:animate-sheet-in-right data-[state=closed]:animate-sheet-out-right",
  left: "inset-y-0 left-0 h-full w-[min(100%_-_3rem,var(--sheet-size,26rem))] border-r data-[state=open]:animate-sheet-in-left data-[state=closed]:animate-sheet-out-left",
  top: "inset-x-0 top-0 max-h-[85dvh] border-b data-[state=open]:animate-sheet-in-top data-[state=closed]:animate-sheet-out-top",
  bottom:
    "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-xl border-t data-[state=open]:animate-sheet-in-bottom data-[state=closed]:animate-sheet-out-bottom",
} as const;
