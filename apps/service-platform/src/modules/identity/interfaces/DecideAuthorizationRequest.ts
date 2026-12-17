import type { z } from "zod";
import type { decideAuthorizationPathSchema } from "../schemas/decideAuthorizationPathSchema.ts";
import type { authorizationDecisionsCreateDocumentSchema } from "../schemas/authorizationDecisionsCreateDocumentSchema.ts";

/**
 * What `decideAuthorizationHandler` reads from the request.
 */
export interface DecideAuthorizationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof decideAuthorizationPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof authorizationDecisionsCreateDocumentSchema>;
}
