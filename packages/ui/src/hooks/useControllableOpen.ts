import { useState } from "react";

/**
 * An open state that the caller may control: its own value wins, and every
 * change is reported.
 *
 * @param isOpen The caller's value, if it controls the state.
 * @param onOpenChange Called with every new state.
 * @returns Whether it is open, and the function that changes it.
 */
export function useControllableOpen(
  isOpen: boolean | undefined,
  onOpenChange: ((isOpen: boolean) => void) | undefined,
): readonly [boolean, (isOpen: boolean) => void] {
  const [isInternalOpen, setIsInternalOpen] = useState(false);
  function setOpen(isNext: boolean): void {
    setIsInternalOpen(isNext);
    onOpenChange?.(isNext);
  }
  return [isOpen ?? isInternalOpen, setOpen];
}
