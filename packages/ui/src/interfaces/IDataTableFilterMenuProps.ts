import type { IDataTableFilterGroup } from "./IDataTableFilterGroup.ts";

/** Props of the menu of a `DataTableFilter`. */
export interface IDataTableFilterMenuProps {
  /** One checkable list per property. */
  readonly groups: readonly IDataTableFilterGroup[];
  /** How many values filter in all. */
  readonly count: number;
}
