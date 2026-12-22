import type { z } from "zod";
import type { listSecretsQuerySchema } from "../schemas/listSecretsQuerySchema.ts";

/** What `listSecretsHandler` reads from the request. */
export interface IListSecretsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listSecretsQuerySchema>;
}
