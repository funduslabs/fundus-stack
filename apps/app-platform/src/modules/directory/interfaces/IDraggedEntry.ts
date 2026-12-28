import type { ITeam } from "@fundusstack/platform-sdk";
import type { ITeamMemberMove } from "./ITeamMemberMove.ts";

/** What is dragged in the tree of teams: a team or a member of one. */
export type IDraggedEntry =
  | { readonly kind: "team"; readonly team: ITeam }
  | { readonly kind: "member"; readonly move: ITeamMemberMove };
