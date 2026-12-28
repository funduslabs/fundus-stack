import type { z } from "zod";
import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { listTeamMembersPathSchema } from "../schemas/listTeamMembersPathSchema.ts";
import type { listTeamMembersQuerySchema } from "../schemas/listTeamMembersQuerySchema.ts";

/**
 * What `listTeamMembersHandler` reads from the request.
 */
export interface IListTeamMembersRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof listTeamMembersPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof listTeamMembersQuerySchema>;
  /** The operations of access, passed in by the route. */
  readonly access: IAccessOperations;
}
