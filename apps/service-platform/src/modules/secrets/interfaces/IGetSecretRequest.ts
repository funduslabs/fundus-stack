import type { z } from "zod";
import type { getSecretPathSchema } from "../schemas/getSecretPathSchema.ts";
import type { getSecretQuerySchema } from "../schemas/getSecretQuerySchema.ts";

/** What `getSecretHandler` reads from the request. */
export interface IGetSecretRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getSecretPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getSecretQuerySchema>;
}
