import type { z } from "zod";
import type { invitationsCreateDocumentSchema } from "../schemas/invitationsCreateDocumentSchema.ts";

/**
 * The OpenAPI component `InvitationsCreateDocument`, as its zod schema outputs it.
 */
export type IInvitationsCreateDocument = z.infer<typeof invitationsCreateDocumentSchema>;
