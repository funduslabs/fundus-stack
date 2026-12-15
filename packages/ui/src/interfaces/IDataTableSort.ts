import type { ISortDirection } from "./ISortDirection.ts";

export interface IDataTableSort {
  columnId: string;
  direction: ISortDirection;
}
