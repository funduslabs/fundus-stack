import type { ICommandMenuGroup } from "./ICommandMenuGroup.ts";
import type { ICommandMenuItem } from "./ICommandMenuItem.ts";

/** Props of the list of a `CommandMenu`. */
export interface ICommandMenuResultsProps {
  /** The groups to show, already filtered. */
  readonly groups: readonly ICommandMenuGroup[];
  /** Nothing matches the search. */
  readonly isEmpty: boolean;
  /** More results are on their way. */
  readonly isLoading: boolean;
  /** The user chose an item. */
  readonly onChoose: (item: ICommandMenuItem) => void;
}
