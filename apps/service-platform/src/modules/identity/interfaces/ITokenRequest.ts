import type { z } from "zod";
import type { tokenRequestBodySchema } from "../schemas/tokenRequestBodySchema.ts";

/**
 * What `tokenHandler` reads from the request.
 */
export interface ITokenRequest {
  /** The validated request body. */
  readonly body: z.infer<typeof tokenRequestBodySchema>;
  /** The common name of the client certificate of the connection, when the internal authority issued it. */
  readonly peerName: string | undefined;
}
