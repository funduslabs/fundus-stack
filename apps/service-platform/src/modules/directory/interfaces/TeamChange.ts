import type { Team } from "./Team.ts";
import type { TeamRefusal } from "./TeamRefusal.ts";

/**
 * The result of creating or changing a team inside its transaction: the
 * team as stored, or why the change was refused.
 */
export type TeamChange = { readonly kind: "done"; readonly team: Team } | TeamRefusal;
