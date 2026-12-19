import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { deleteServiceAccountPathSchema } from "../schemas/deleteServiceAccountPathSchema.ts";
import type { deleteServiceAccountHeadersSchema } from "../schemas/deleteServiceAccountHeadersSchema.ts";

/**
 * What `deleteServiceAccountHandler` reads from the request.
 */
export interface IDeleteServiceAccountRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteServiceAccountPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof deleteServiceAccountHeadersSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
