import type { z } from "zod";
import type { deleteDelegationHeadersSchema } from "../schemas/deleteDelegationHeadersSchema.ts";
import type { deleteDelegationPathSchema } from "../schemas/deleteDelegationPathSchema.ts";

/**
 * What `deleteDelegationHandler` reads from the request.
 */
export interface IDeleteDelegationRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteDelegationPathSchema>;
  /** The validated headers. */
  readonly headers: z.infer<typeof deleteDelegationHeadersSchema>;
}
