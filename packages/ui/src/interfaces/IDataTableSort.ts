import type { ISortDirection } from "./ISortDirection.ts";

export interface IDataTableSort {
  readonly columnId: string;
  readonly direction: ISortDirection;
}
