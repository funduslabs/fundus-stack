/** Where the `Toaster` puts its stack by its `position`; at the bottom the newest toast sits lowest. */
export const TOAST_POSITIONS = {
  "top-left": "top-0 left-0",
  "top-center": "top-0 left-1/2 -translate-x-1/2",
  "top-right": "top-0 right-0",
  "bottom-left": "bottom-0 left-0 flex-col-reverse",
  "bottom-center": "bottom-0 left-1/2 -translate-x-1/2 flex-col-reverse",
  "bottom-right": "right-0 bottom-0 flex-col-reverse",
} as const;
