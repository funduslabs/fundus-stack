import type { IDataTableFilterGroup } from "./IDataTableFilterGroup.ts";

/** Props of the parts of a `DataTableFilter` that show one property. */
export interface IDataTableFilterGroupProps {
  /** The property and its values. */
  readonly group: IDataTableFilterGroup;
}
