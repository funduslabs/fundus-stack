import type { IDataTableFilterGroup } from "./IDataTableFilterGroup.ts";

export interface IDataTableFilterProps {
  groups: readonly IDataTableFilterGroup[];
  className?: string;
}
