import type { z } from "zod";
import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { moveTeamMembersPathSchema } from "../schemas/moveTeamMembersPathSchema.ts";
import type { ITeamsMoveMembersDocument } from "./ITeamsMoveMembersDocument.ts";

/**
 * What `moveTeamMembersHandler` reads from the request.
 */
export interface IMoveTeamMembersRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof moveTeamMembersPathSchema>;
  /** The validated request body. */
  readonly body: ITeamsMoveMembersDocument;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
