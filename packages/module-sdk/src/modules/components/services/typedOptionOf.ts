import type { IComboboxOption } from "../interfaces/IComboboxOption.ts";

/**
 * The text of a `TagInput` as an option of its own, where the user may add what is not in the list.
 *
 * @param search The text as typed.
 * @param taken The values that exist already, as an option or a tag.
 * @param describe Says what choosing the text does.
 * @returns The option; none for an empty text or a value that exists.
 */
export function typedOptionOf(
  search: string,
  taken: readonly string[],
  describe: () => string,
): readonly IComboboxOption[] {
  const value = search.trim();
  return value === "" || taken.includes(value) ? [] : [{ value, label: value, description: describe() }];
}
