import type { z } from "zod";
import type { revokeUserApplicationHeadersSchema } from "../schemas/revokeUserApplicationHeadersSchema.ts";
import type { revokeUserApplicationPathSchema } from "../schemas/revokeUserApplicationPathSchema.ts";

/**
 * What `revokeUserApplicationHandler` reads from the request.
 */
export interface RevokeUserApplicationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof revokeUserApplicationPathSchema>;
  /** The validated headers. */
  readonly headers: z.output<typeof revokeUserApplicationHeadersSchema>;
}
