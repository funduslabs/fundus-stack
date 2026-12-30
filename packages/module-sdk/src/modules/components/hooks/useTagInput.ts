import { useState } from "react";
import type { ITagInputProps } from "../interfaces/ITagInputProps.ts";
import type { ITagInputState } from "../interfaces/ITagInputState.ts";
import { matchesOption } from "../services/matchesOption.ts";
import { nextOptionIndex } from "../services/nextOptionIndex.ts";
import { tagInputHandlersOf } from "../services/tagInputHandlersOf.ts";
import { typedOptionOf } from "../services/typedOptionOf.ts";
import { useUiTranslation } from "./useUiTranslation.ts";

/**
 * The text and the suggestions of a `TagInput`.
 *
 * @param props The options, the chosen values and what changes them.
 * @returns The state and what changes it.
 */
export function useTagInput(
  props: Pick<ITagInputProps, "options" | "values" | "onValuesChange" | "canAddText">,
): ITagInputState {
  const { options, values, onValuesChange, canAddText = false } = props;
  const t = useUiTranslation();
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [index, setActiveIndex] = useState(0);
  const known = options.filter((option) => !values.includes(option.value) && matchesOption(option, search));
  const taken = [...values, ...options.map((option) => option.value)];
  const typed = canAddText ? typedOptionOf(search, taken, () => t("tagInput.add")) : [];
  const matches = [...known, ...typed];
  // The option at the index may be gone or not to be chosen: then the next one that can be.
  const activeIndex = nextOptionIndex(matches, Math.min(index, matches.length) - 1, 1);
  function changeSearch(text: string): void {
    // Other suggestions start at the first; after a choice from the same ones the place stays.
    if (text !== search) setActiveIndex(0);
    setSearch(text);
  }
  function choose(...added: readonly string[]): void {
    const texts = added.map((text) => text.trim()).filter((text) => text !== "");
    if (texts.length > 0) onValuesChange([...new Set([...values, ...texts])]);
    changeSearch("");
  }
  function remove(value: string): void {
    onValuesChange(values.filter((other) => other !== value));
  }
  const state = {
    search,
    isOpen,
    setIsOpen,
    matches,
    activeIndex,
    setActiveIndex,
    choose,
    canAddText,
    remove,
  };
  return { ...state, ...tagInputHandlersOf({ ...state, values, changeSearch }) };
}
