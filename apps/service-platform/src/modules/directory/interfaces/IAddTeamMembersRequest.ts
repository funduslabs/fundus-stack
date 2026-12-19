import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { addTeamMembersPathSchema } from "../schemas/addTeamMembersPathSchema.ts";
import type { toManySchema } from "../../../schemas/toManySchema.ts";

/**
 * What `addTeamMembersHandler` reads from the request.
 */
export interface IAddTeamMembersRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof addTeamMembersPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof toManySchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
