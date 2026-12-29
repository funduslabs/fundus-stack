import { Popover as PopoverPrimitive } from "radix-ui";
import { type JSX, type MouseEvent, useContext } from "react";
import { useNeverRecordMark } from "../../recording/hooks/useNeverRecordMark.ts";
import { MENU_CONTENT_CLASSES } from "../constants/MENU_CONTENT_CLASSES.ts";
import type { ITagInputPopupProps } from "../interfaces/ITagInputPopupProps.ts";
import { FieldContext } from "../providers/FieldContext.ts";
import { cn } from "../services/cn.ts";
import { keepScrollEvent } from "../services/keepScrollEvent.ts";
import { TagInputList } from "./TagInputList.tsx";

/** Keeps the focus in the text field, when the popover opens or closes and when it is clicked. */
function keepFocus(event: Event | MouseEvent): void {
  event.preventDefault();
}

/**
 * The suggestions of a `TagInput` in a popover below or above its box.
 *
 * @param props See {@link ITagInputPopupProps}.
 * @returns The popover.
 */
export function TagInputPopup(props: ITagInputPopupProps): JSX.Element {
  const { state, listId, box, emptyText, popupSide = "bottom", "aria-label": ariaLabel } = props;
  const neverRecordMark = useNeverRecordMark();
  const field = useContext(FieldContext);
  function handleInteractOutside(event: CustomEvent & { readonly target: EventTarget | null }): void {
    if (event.target instanceof Node && box.current?.contains(event.target)) event.preventDefault();
  }
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        {...neverRecordMark}
        role="presentation"
        side={popupSide}
        align="start"
        sideOffset={4}
        collisionPadding={8}
        onOpenAutoFocus={keepFocus}
        onCloseAutoFocus={keepFocus}
        onMouseDown={keepFocus}
        onInteractOutside={handleInteractOutside}
        onWheel={keepScrollEvent}
        onTouchMove={keepScrollEvent}
        className={cn(MENU_CONTENT_CLASSES, "w-(--radix-popover-trigger-width) min-w-56 outline-none")}
      >
        <TagInputList
          {...state}
          id={listId}
          emptyText={emptyText}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel === undefined ? field?.labelId : undefined}
        />
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}
