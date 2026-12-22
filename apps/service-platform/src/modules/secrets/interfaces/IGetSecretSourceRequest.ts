import type { z } from "zod";
import type { getSecretSourcePathSchema } from "../schemas/getSecretSourcePathSchema.ts";
import type { getSecretSourceQuerySchema } from "../schemas/getSecretSourceQuerySchema.ts";

/** What `getSecretSourceHandler` reads from the request. */
export interface IGetSecretSourceRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getSecretSourcePathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getSecretSourceQuerySchema>;
}
