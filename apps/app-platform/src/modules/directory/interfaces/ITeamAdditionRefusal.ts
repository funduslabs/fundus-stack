import type { ITeamAdditions } from "./ITeamAdditions.ts";

/** Why a new team did not get its members or its roles. */
export interface ITeamAdditionRefusal {
  /** What it did not get. */
  readonly kind: keyof ITeamAdditions;
  /** The refusal of the platform. */
  readonly error: unknown;
}
