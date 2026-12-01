import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `InvitationsAttributes`.
 */
export const invitationsAttributesSchema = z.object({
  email: z.email().optional(),
  status: z.enum(["pending", "accepted", "expired", "revoked"]).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  expiresAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
});
