import type { z } from "zod";
import type { IAcceptInvitationArgs } from "./IAcceptInvitationArgs.ts";
import type { invitationAcceptancesCreateDocumentSchema } from "../schemas/invitationAcceptancesCreateDocumentSchema.ts";

/**
 * What `createInvitationAcceptanceHandler` reads from the request.
 */
export interface ICreateInvitationAcceptanceRequest {
  /** The validated request body. */
  readonly body: z.infer<typeof invitationAcceptancesCreateDocumentSchema>;
  /** Accepts the token; directory's `acceptInvitationToken`, passed in by the route. */
  readonly acceptInvitationToken: IAcceptInvitationArgs["acceptInvitationToken"];
}
