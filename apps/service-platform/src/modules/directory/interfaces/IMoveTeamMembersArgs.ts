import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { ITeamId } from "./ITeamId.ts";
import type { ITeamsMoveMembersDocument } from "./ITeamsMoveMembersDocument.ts";

/**
 * Members to move from one team to another.
 */
export interface IMoveTeamMembersArgs extends ITeamId {
  /** The validated document, with the new team and the members. */
  readonly document: ITeamsMoveMembersDocument;
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: IAccessOperations;
}
