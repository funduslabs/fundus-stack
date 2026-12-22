import type { z } from "zod";
import type { deleteSecretPathSchema } from "../schemas/deleteSecretPathSchema.ts";
import type { deleteSecretHeadersSchema } from "../schemas/deleteSecretHeadersSchema.ts";

/** What `deleteSecretHandler` reads from the request. */
export interface IDeleteSecretRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteSecretPathSchema>;
  /** The validated header parameters. */
  readonly headers: z.infer<typeof deleteSecretHeadersSchema>;
}
