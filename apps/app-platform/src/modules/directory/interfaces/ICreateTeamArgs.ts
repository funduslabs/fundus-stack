import type { ITeamInput } from "./ITeamInput.ts";

/** What `createTeam` creates. */
export interface ICreateTeamArgs extends ITeamInput {
  /** Kept for retries of the same submission (`useIdempotencyKey`). */
  readonly idempotencyKey: string;
  /** The team the new one goes below; none for a top-level team. */
  readonly parentId?: string;
}
