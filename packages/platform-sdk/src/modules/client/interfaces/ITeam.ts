import type { components } from "../../../generated/v1.ts";

/** A team of the organisation (`teams`): its id, its attributes and the team it belongs to. */
export type ITeam = {
  readonly id: string;
  /** The id of the team it is a subteam of, `null` for a top-level team, when the platform says. */
  readonly parentId?: string | null;
} & Readonly<components["schemas"]["TeamsAttributes"]>;
