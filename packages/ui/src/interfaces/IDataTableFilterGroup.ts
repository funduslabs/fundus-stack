import type { IDataTableFilterOption } from "./IDataTableFilterOption.ts";

/** One property the rows are filtered by, e.g. the status, with the values to pick from. */
export interface IDataTableFilterGroup {
  id: string;
  label: string;
  options: readonly IDataTableFilterOption[];
  /** The picked values; none picked means this property does not filter. */
  value: readonly string[];
  onValueChange: (value: string[]) => void;
}
