import type { MouseEvent, PointerEvent } from "react";

/** What `useHoverPopover` returns: the props of the parts of the popover. */
export interface IHoverPopover {
  /** For `Popover`. */
  readonly root: { readonly open: boolean; readonly onOpenChange: (isOpen: boolean) => void };
  /** For the trigger and the content: the pointer may move from one to the other. */
  readonly hover: {
    readonly onPointerEnter: (event: PointerEvent) => void;
    readonly onPointerLeave: (event: PointerEvent) => void;
  };
  /** For the trigger. */
  readonly onTriggerClick: (event: MouseEvent) => void;
  /** For `onOpenAutoFocus` and `onCloseAutoFocus` of the content. */
  readonly onAutoFocus: (event: Event) => void;
}
