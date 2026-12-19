import type { z } from "zod";
import type { decideAuthorizationPathSchema } from "../schemas/decideAuthorizationPathSchema.ts";
import type { authorizationDecisionsCreateDocumentSchema } from "../schemas/authorizationDecisionsCreateDocumentSchema.ts";

/**
 * What `decideAuthorizationHandler` reads from the request.
 */
export interface IDecideAuthorizationRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof decideAuthorizationPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof authorizationDecisionsCreateDocumentSchema>;
}
