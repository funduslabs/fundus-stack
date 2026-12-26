import type { ICommandMenuItem } from "./ICommandMenuItem.ts";

/** Props of one item in the list of a `CommandMenu`. */
export interface ICommandMenuEntryProps {
  /** The item. */
  readonly item: ICommandMenuItem;
  /** The user chose the item. */
  readonly onChoose: (item: ICommandMenuItem) => void;
}
