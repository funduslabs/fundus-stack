import type { z } from "zod";
import type { getDelegationPathSchema } from "../schemas/getDelegationPathSchema.ts";
import type { getDelegationQuerySchema } from "../schemas/getDelegationQuerySchema.ts";

/**
 * What `getDelegationHandler` reads from the request.
 */
export interface IGetDelegationRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getDelegationPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getDelegationQuerySchema>;
}
