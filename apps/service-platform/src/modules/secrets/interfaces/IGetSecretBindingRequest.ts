import type { z } from "zod";
import type { getSecretBindingPathSchema } from "../schemas/getSecretBindingPathSchema.ts";
import type { getSecretBindingQuerySchema } from "../schemas/getSecretBindingQuerySchema.ts";

/** What `getSecretBindingHandler` reads from the request. */
export interface IGetSecretBindingRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getSecretBindingPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getSecretBindingQuerySchema>;
}
