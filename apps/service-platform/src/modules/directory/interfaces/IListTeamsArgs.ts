import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { IListTeamsQuery } from "./IListTeamsQuery.ts";

/**
 * Input of `listTeams`.
 */
export interface IListTeamsArgs {
  /** The validated query. */
  readonly query: IListTeamsQuery;
  /** The operations of access, which count roles and permissions. */
  readonly access: IAccessOperations;
}
