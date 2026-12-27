import type { IComboboxOption } from "../../components/interfaces/IComboboxOption.ts";
import type { IUrlControlAddress } from "../interfaces/IUrlControlAddress.ts";

/**
 * The addresses of a source as options of a `Combobox`, which finds them by
 * name, description and URL.
 *
 * @param addresses The addresses.
 * @returns An option for each; one that cannot be chosen is disabled.
 */
export function urlAddressOptions(addresses: readonly IUrlControlAddress[]): readonly IComboboxOption[] {
  return addresses.map(({ url, name, description, canBeChosen }) => ({
    value: url,
    label: name,
    keywords: [url, description ?? ""],
    disabled: !canBeChosen,
    ...(description !== undefined && { description }),
  }));
}
