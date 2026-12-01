import { z } from "zod";
import { invitationsSchema } from "./invitationsSchema.ts";

/**
 * The OpenAPI component `InvitationsDocument`.
 */
export const invitationsDocumentSchema = z.object({
  data: invitationsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
