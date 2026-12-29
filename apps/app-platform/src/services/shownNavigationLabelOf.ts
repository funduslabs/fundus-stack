import type { ReactNode } from "react";
import type { IHostI18n } from "../interfaces/IHostI18n.ts";
import type { IHostNavigationEntry } from "../interfaces/IHostNavigationEntry.ts";

/**
 * The label of an entry of the navigation to show in the console: a text of
 * the host marked as fixed, the label of a module without a mark.
 *
 * @param entry The entry, of the host or of a module.
 * @param i18n The texts of the host.
 * @returns The label.
 */
export function shownNavigationLabelOf({ label }: IHostNavigationEntry, i18n: IHostI18n): ReactNode {
  return typeof label === "string" ? i18n.fixed(label) : i18n.pick(label);
}
