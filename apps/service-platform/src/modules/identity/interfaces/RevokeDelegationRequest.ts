import type { z } from "zod";
import type { revokeDelegationHeadersSchema } from "../schemas/revokeDelegationHeadersSchema.ts";
import type { revokeDelegationPathSchema } from "../schemas/revokeDelegationPathSchema.ts";

/**
 * What `revokeDelegationHandler` reads from the request.
 */
export interface RevokeDelegationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof revokeDelegationPathSchema>;
  /** The validated headers. */
  readonly headers: z.output<typeof revokeDelegationHeadersSchema>;
}
