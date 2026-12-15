import type { IDataTableFilterGroup } from "./IDataTableFilterGroup.ts";

/** Props of {@link DataTableFilter}. */
export interface IDataTableFilterProps {
  /** The properties to filter by, each with its values. */
  readonly groups: readonly IDataTableFilterGroup[];
  /** Classes of the box around the filters and the menu button. */
  readonly className?: string;
}
