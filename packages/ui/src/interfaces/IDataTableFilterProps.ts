import type { IDataTableFilterGroup } from "./IDataTableFilterGroup.ts";

export interface IDataTableFilterProps {
  readonly groups: readonly IDataTableFilterGroup[];
  readonly className?: string;
}
