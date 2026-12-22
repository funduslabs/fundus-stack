import type { z } from "zod";
import type { listSecretSourceEntriesPathSchema } from "../schemas/listSecretSourceEntriesPathSchema.ts";
import type { listSecretSourceEntriesQuerySchema } from "../schemas/listSecretSourceEntriesQuerySchema.ts";

/** What `listSecretSourceEntriesHandler` reads from the request. */
export interface IListSecretSourceEntriesRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof listSecretSourceEntriesPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof listSecretSourceEntriesQuerySchema>;
}
