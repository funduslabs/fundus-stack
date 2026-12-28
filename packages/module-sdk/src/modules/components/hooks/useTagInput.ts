import { useState } from "react";
import type { ITagInputProps } from "../interfaces/ITagInputProps.ts";
import type { ITagInputState } from "../interfaces/ITagInputState.ts";
import { matchesOption } from "../services/matchesOption.ts";
import { nextOptionIndex } from "../services/nextOptionIndex.ts";
import { tagInputKeysOf } from "../services/tagInputKeysOf.ts";

/**
 * The text and the suggestions of a `TagInput`.
 *
 * @param props The options, the chosen values and what changes them.
 * @returns The state and what changes it.
 */
export function useTagInput(
  props: Pick<ITagInputProps, "options" | "values" | "onValuesChange">,
): ITagInputState {
  const { options, values, onValuesChange } = props;
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [index, setActiveIndex] = useState(0);
  const matches = options.filter((option) => !values.includes(option.value) && matchesOption(option, search));
  // The option at the index may be gone or not to be chosen: then the next one that can be.
  const activeIndex = nextOptionIndex(matches, Math.min(index, matches.length) - 1, 1);
  function changeSearch(text: string): void {
    // Other suggestions start at the first; after a choice from the same ones the place stays.
    if (text !== search) setActiveIndex(0);
    setSearch(text);
  }
  function choose(value: string): void {
    onValuesChange([...values, value]);
    changeSearch("");
  }
  function remove(value: string): void {
    onValuesChange(values.filter((other) => other !== value));
  }
  const state = { search, isOpen, setIsOpen, matches, activeIndex, setActiveIndex, choose, remove };
  return {
    ...state,
    handleChange: (event) => {
      changeSearch(event.target.value);
      setIsOpen(true);
    },
    handleKeyDown: tagInputKeysOf({ ...state, values }),
    handleClick: () => setIsOpen(true),
    handleBlur: () => {
      setIsOpen(false);
      changeSearch("");
    },
  };
}
