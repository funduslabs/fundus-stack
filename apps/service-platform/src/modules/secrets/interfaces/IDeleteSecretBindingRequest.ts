import type { z } from "zod";
import type { deleteSecretBindingPathSchema } from "../schemas/deleteSecretBindingPathSchema.ts";
import type { deleteSecretBindingHeadersSchema } from "../schemas/deleteSecretBindingHeadersSchema.ts";

/** What `deleteSecretBindingHandler` reads from the request. */
export interface IDeleteSecretBindingRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteSecretBindingPathSchema>;
  /** The validated header parameters. */
  readonly headers: z.infer<typeof deleteSecretBindingHeadersSchema>;
}
