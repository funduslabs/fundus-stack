import type { KeyboardEvent } from "react";
import type { ITagInputKeysArgs } from "../interfaces/ITagInputKeysArgs.ts";
import { nextOptionIndex } from "./nextOptionIndex.ts";

/**
 * The keys of a `TagInput`: the arrows move through the suggestions, Enter chooses one and Backspace in the
 * empty field removes the last tag.
 *
 * @param args The state of the field and what changes it.
 * @returns The handler of the text field.
 */
export function tagInputKeysOf(args: ITagInputKeysArgs): (event: KeyboardEvent<HTMLInputElement>) => void {
  const { search, isOpen, setIsOpen, matches, activeIndex, setActiveIndex, values } = args;
  function move(event: KeyboardEvent, step: 1 | -1): void {
    event.preventDefault();
    if (isOpen) setActiveIndex(nextOptionIndex(matches, activeIndex, step));
    setIsOpen(true);
  }
  function handleEnter(event: KeyboardEvent): void {
    // Closed, Enter submits the form as in any other field, once there is no text left to add.
    if (!isOpen && !(args.canAddText && search.trim() !== "")) return;
    event.preventDefault();
    const active = matches[activeIndex];
    if (isOpen && active !== undefined) args.choose(active.value);
    else if (args.canAddText) args.choose(search);
  }
  function handleBackspace(): void {
    const last = values.at(-1);
    if (search === "" && last !== undefined) args.remove(last);
  }
  return (event) => {
    // While a character is composed, the keys belong to the input method.
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown") move(event, 1);
    if (event.key === "ArrowUp") move(event, -1);
    if (event.key === "Enter") handleEnter(event);
    if (event.key === "Backspace") handleBackspace();
  };
}
