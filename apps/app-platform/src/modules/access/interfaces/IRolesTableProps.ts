import type { ISearchableRolesProps } from "./ISearchableRolesProps.ts";

/** Props of `RolesTable`. */
export interface IRolesTableProps extends ISearchableRolesProps {
  /** The searched text, marked in the rows; empty without a search. */
  readonly search: string;
}
