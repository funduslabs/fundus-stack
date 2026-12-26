/** One entry of a command menu: a page to go to, an object to open or an action to run. */
export interface ICommandMenuItem {
  /** Unique within the menu. */
  readonly id: string;
  /** The text of the item; the search matches it. */
  readonly label: string;
  /** Secondary text after the label, e.g. an email address or the product of a page. */
  readonly description?: string;
  /** A name of the icon set (`NavigationIcon`); an unknown name shows a neutral circle. */
  readonly icon?: string;
  /** Further words the search matches when typed in full, e.g. `["add", "new"]`. */
  readonly keywords?: readonly string[];
  /** Keys shown at the end of the item, e.g. `["G", "U"]`. Display only. */
  readonly shortcut?: readonly string[];
  /** Runs once the menu has closed and given focus back. */
  readonly onSelect: () => void;
}
