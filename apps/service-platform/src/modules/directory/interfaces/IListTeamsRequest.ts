import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { listTeamsQuerySchema } from "../schemas/listTeamsQuerySchema.ts";

/**
 * What `listTeamsHandler` reads from the request.
 */
export interface IListTeamsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listTeamsQuerySchema>;
  /** The operations of access, passed in by the route. */
  readonly access: IAccessOperations;
}
