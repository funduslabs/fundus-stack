import type { ITeamReference } from "./ITeamReference.ts";

/** Which teams `useTeamOptions` offers besides those it reads, and which not. */
export interface ITeamOptionsArgs {
  /** A team to offer while the teams are still read, e.g. the one that is chosen already. */
  readonly known: ITeamReference | undefined;
  /** The id of a team that is not offered, nor any of its subteams: it cannot go below itself. */
  readonly movedId: string | undefined;
}
