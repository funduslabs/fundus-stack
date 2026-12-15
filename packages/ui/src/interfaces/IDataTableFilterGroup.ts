import type { IDataTableFilterOption } from "./IDataTableFilterOption.ts";

/** One property the rows are filtered by, e.g. the status, with the values to pick from. */
export interface IDataTableFilterGroup {
  /** Identifies the property among the groups. */
  readonly id: string;
  /** The name of the property, shown as the heading of its values. */
  readonly label: string;
  /** The values to pick from. */
  readonly options: readonly IDataTableFilterOption[];
  /** The picked values; none picked means this property does not filter. */
  readonly value: readonly string[];
  /** Called with the picked values after every change. */
  readonly onValueChange: (value: readonly string[]) => void;
}
