import type { IComboboxOption } from "../interfaces/IComboboxOption.ts";

/**
 * Whether an option matches a search: its label or one of its keywords contains the text.
 *
 * @param option The option.
 * @param search The text as typed; case and outer spaces do not matter.
 * @returns Whether it matches; everything matches an empty search.
 */
export function matchesOption(option: IComboboxOption, search: string): boolean {
  const wanted = search.trim().toLowerCase();
  return [option.label, ...(option.keywords ?? [])].some((text) => text.toLowerCase().includes(wanted));
}
