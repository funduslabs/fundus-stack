import type { ICommandMenuGroup } from "@fundusstack/module-sdk/components";

/** The groups of the command menu and whether the platform is still being searched. */
export interface ICommandGroups {
  /** The groups, in their order. */
  readonly groups: readonly ICommandMenuGroup[];
  /** Whether a search of the platform is still running. */
  readonly isSearching: boolean;
}
