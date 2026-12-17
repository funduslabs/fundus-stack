import type { z } from "zod";
import type { getDelegationPathSchema } from "../schemas/getDelegationPathSchema.ts";
import type { getDelegationQuerySchema } from "../schemas/getDelegationQuerySchema.ts";

/**
 * What `getDelegationHandler` reads from the request.
 */
export interface GetDelegationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getDelegationPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getDelegationQuerySchema>;
}
