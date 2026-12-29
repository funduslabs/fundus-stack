import type { IComboboxOption } from "@fundusstack/module-sdk/components";

/** The roles a team gets from the teams above it. */
export interface IInheritedRoles {
  /** The roles, each with the teams it comes from. */
  readonly roles: readonly IComboboxOption[];
  /** Whether some are still read. */
  readonly isLoading: boolean;
  /** Why they could not all be read, or `null`. */
  readonly error: Error | null;
}
