import type { ICommandMenuGroup } from "./ICommandMenuGroup.ts";

/** Props of {@link CommandMenu}. */
export interface ICommandMenuProps {
  /** Whether the menu is open. */
  readonly open: boolean;
  /** Called when the menu opens or closes. */
  readonly onOpenChange: (isOpen: boolean) => void;
  /** In this order; groups without a matching item are left out. */
  readonly groups: readonly ICommandMenuGroup[];
  /** The search, when the app controls it (e.g. to search a server); cleared on close. */
  readonly search?: string;
  /** Called when the user types in the search field. */
  readonly onSearchChange?: (search: string) => void;
  /** Further items are being searched for: shows "Searching…" instead of "No results.". */
  readonly isLoading?: boolean;
  /** The search field's placeholder, e.g. what can be searched; "Search or type a command…" in the page's language by default. */
  readonly placeholder?: string;
}
