import type { ICommandMenuItem } from "./ICommandMenuItem.ts";

/** Items under one heading, e.g. "Go to" or "Users". */
export interface ICommandMenuGroup {
  /** Unique within the menu. */
  readonly id: string;
  readonly heading: string;
  readonly items: readonly ICommandMenuItem[];
  /**
   * Whether the menu filters the items by the search (default). `false`
   * for items that already match it, e.g. the results of a server search.
   */
  readonly shouldFilter?: boolean;
}
