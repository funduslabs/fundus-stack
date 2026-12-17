import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { z } from "zod";
import type { deleteServiceAccountPathSchema } from "../schemas/deleteServiceAccountPathSchema.ts";
import type { deleteServiceAccountHeadersSchema } from "../schemas/deleteServiceAccountHeadersSchema.ts";

/**
 * What `deleteServiceAccountHandler` reads from the request.
 */
export interface DeleteServiceAccountRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteServiceAccountPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof deleteServiceAccountHeadersSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
