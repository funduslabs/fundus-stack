import type { IDataTableSort } from "@fundusstack/module-sdk/components";
import type { IApplicationStatus } from "./IApplicationStatus.ts";

/** The arguments of `applicationListInputOf`. */
export interface IApplicationListInputOfArgs {
  /** The statuses the list is filtered by; none for all. */
  readonly statuses: readonly IApplicationStatus[];
  /** The settled, trimmed search. */
  readonly query: string;
  /** The sort of the table; `null` for none. */
  readonly sort: IDataTableSort | null;
}
