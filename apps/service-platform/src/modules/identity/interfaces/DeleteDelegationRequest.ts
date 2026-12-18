import type { z } from "zod";
import type { deleteDelegationHeadersSchema } from "../schemas/deleteDelegationHeadersSchema.ts";
import type { deleteDelegationPathSchema } from "../schemas/deleteDelegationPathSchema.ts";

/**
 * What `deleteDelegationHandler` reads from the request.
 */
export interface DeleteDelegationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteDelegationPathSchema>;
  /** The validated headers. */
  readonly headers: z.output<typeof deleteDelegationHeadersSchema>;
}
