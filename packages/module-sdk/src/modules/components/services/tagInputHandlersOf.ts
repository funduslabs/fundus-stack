import type { ITagInputHandlersArgs } from "../interfaces/ITagInputHandlersArgs.ts";
import type { ITagInputState } from "../interfaces/ITagInputState.ts";
import { tagInputKeysOf } from "./tagInputKeysOf.ts";

/**
 * What the text field of a `TagInput` does when the user types, presses a key, clicks or leaves it.
 *
 * @param args The state of the field and what changes it.
 * @returns The handlers of the text field.
 */
export function tagInputHandlersOf(
  args: ITagInputHandlersArgs,
): Pick<ITagInputState, "handleChange" | "handleKeyDown" | "handleClick" | "handleBlur"> {
  const { search, setIsOpen, choose, canAddText, changeSearch } = args;
  return {
    handleChange: (event) => {
      const text = event.target.value;
      if (canAddText && text.includes(",")) choose(...text.split(","));
      else changeSearch(text);
      setIsOpen(true);
    },
    handleKeyDown: tagInputKeysOf(args),
    handleClick: () => setIsOpen(true),
    handleBlur: () => {
      setIsOpen(false);
      if (canAddText) choose(search);
      else changeSearch("");
    },
  };
}
