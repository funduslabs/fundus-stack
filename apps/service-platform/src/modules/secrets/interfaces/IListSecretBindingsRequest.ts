import type { z } from "zod";
import type { listSecretBindingsQuerySchema } from "../schemas/listSecretBindingsQuerySchema.ts";

/** What `listSecretBindingsHandler` reads from the request. */
export interface IListSecretBindingsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listSecretBindingsQuerySchema>;
}
