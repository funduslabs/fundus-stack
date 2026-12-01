import type { z } from "zod";
import type { createUserTokenPathSchema } from "../schemas/createUserTokenPathSchema.ts";
import type { createUserTokenHeadersSchema } from "../schemas/createUserTokenHeadersSchema.ts";
import type { personalAccessTokensCreateDocumentSchema } from "../schemas/personalAccessTokensCreateDocumentSchema.ts";

/**
 * What `createUserTokenHandler` reads from the request.
 */
export interface CreateUserTokenRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof createUserTokenPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createUserTokenHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof personalAccessTokensCreateDocumentSchema>;
}
