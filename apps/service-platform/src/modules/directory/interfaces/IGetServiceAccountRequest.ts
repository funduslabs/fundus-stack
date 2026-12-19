import type { z } from "zod";
import type { getServiceAccountPathSchema } from "../schemas/getServiceAccountPathSchema.ts";
import type { getServiceAccountQuerySchema } from "../schemas/getServiceAccountQuerySchema.ts";

/**
 * What `getServiceAccountHandler` reads from the request.
 */
export interface IGetServiceAccountRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getServiceAccountPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getServiceAccountQuerySchema>;
}
