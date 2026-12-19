import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { createInvitationHeadersSchema } from "../schemas/createInvitationHeadersSchema.ts";
import type { invitationsCreateDocumentSchema } from "../schemas/invitationsCreateDocumentSchema.ts";

/**
 * What `createInvitationHandler` reads from the request.
 */
export interface ICreateInvitationRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createInvitationHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof invitationsCreateDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
