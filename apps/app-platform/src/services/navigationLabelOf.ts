import type { IHostI18n } from "../interfaces/IHostI18n.ts";
import type { IHostNavigationEntry } from "../interfaces/IHostNavigationEntry.ts";

/**
 * The label of an entry of the navigation in the language of the console.
 *
 * @param entry The entry, of the host or of a module.
 * @param i18n The texts of the host.
 * @returns The label.
 */
export function navigationLabelOf({ label }: IHostNavigationEntry, i18n: IHostI18n): string {
  return typeof label === "string" ? i18n.t(label) : i18n.pick(label);
}
