import type { z } from "zod";
import type { reauthenticateCurrentSessionHeadersSchema } from "../schemas/reauthenticateCurrentSessionHeadersSchema.ts";
import type { reauthenticateCurrentSessionRequestBodySchema } from "../schemas/reauthenticateCurrentSessionRequestBodySchema.ts";

/**
 * What `reauthenticateCurrentSessionHandler` reads from the request.
 */
export interface ReauthenticateCurrentSessionRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof reauthenticateCurrentSessionHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof reauthenticateCurrentSessionRequestBodySchema>;
}
