import type { IDataTableFilterGroup } from "./IDataTableFilterGroup.ts";
import type { IDataTableFilterOption } from "./IDataTableFilterOption.ts";

/** Props of one checkable value in the menu of a `DataTableFilter`. */
export interface IDataTableFilterOptionProps {
  /** The property the value belongs to. */
  readonly group: IDataTableFilterGroup;
  /** The value. */
  readonly option: IDataTableFilterOption;
}
