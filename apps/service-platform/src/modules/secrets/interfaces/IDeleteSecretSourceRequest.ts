import type { z } from "zod";
import type { deleteSecretSourcePathSchema } from "../schemas/deleteSecretSourcePathSchema.ts";
import type { deleteSecretSourceHeadersSchema } from "../schemas/deleteSecretSourceHeadersSchema.ts";

/** What `deleteSecretSourceHandler` reads from the request. */
export interface IDeleteSecretSourceRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteSecretSourcePathSchema>;
  /** The validated header parameters. */
  readonly headers: z.infer<typeof deleteSecretSourceHeadersSchema>;
}
