import type { ILoadManageableTeamArgs } from "./ILoadManageableTeamArgs.ts";

/**
 * A team and the one its members move to, to load inside an open transaction.
 */
export interface ILockTeamPairArgs extends ILoadManageableTeamArgs {
  /** Id of the team the members move to. */
  readonly targetId: string;
}
