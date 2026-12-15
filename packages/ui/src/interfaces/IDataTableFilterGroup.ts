import type { IDataTableFilterOption } from "./IDataTableFilterOption.ts";

/** One property the rows are filtered by, e.g. the status, with the values to pick from. */
export interface IDataTableFilterGroup {
  readonly id: string;
  readonly label: string;
  readonly options: readonly IDataTableFilterOption[];
  /** The picked values; none picked means this property does not filter. */
  readonly value: readonly string[];
  readonly onValueChange: (value: readonly string[]) => void;
}
