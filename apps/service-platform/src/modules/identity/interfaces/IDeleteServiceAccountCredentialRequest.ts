import type { z } from "zod";
import type { deleteServiceAccountCredentialHeadersSchema } from "../schemas/deleteServiceAccountCredentialHeadersSchema.ts";
import type { deleteServiceAccountCredentialPathSchema } from "../schemas/deleteServiceAccountCredentialPathSchema.ts";

/**
 * What `deleteServiceAccountCredentialHandler` reads from the request.
 */
export interface IDeleteServiceAccountCredentialRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteServiceAccountCredentialPathSchema>;
  /** The validated headers. */
  readonly headers: z.infer<typeof deleteServiceAccountCredentialHeadersSchema>;
}
