import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The OpenAPI component `InvitationsUpdateDocument`.
 */
export const invitationsUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("invitations"),
    id: idSchema,
    attributes: z.object({
      status: z.enum(["pending", "accepted", "expired", "revoked"]).optional(),
    }),
  }),
});
