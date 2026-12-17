import type { z } from "zod";
import type { revokeDelegationPathSchema } from "../schemas/revokeDelegationPathSchema.ts";

/**
 * What `revokeDelegationHandler` reads from the request.
 */
export interface RevokeDelegationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof revokeDelegationPathSchema>;
}
