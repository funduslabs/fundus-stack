import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `MfaFactorsAttributes`.
 */
export const mfaFactorsAttributesSchema = z.object({
  /**
   * Authenticator app (TOTP, RFC 6238). The only kind in v1.
   */
  kind: z.enum(["totp"]).optional(),
  /**
   * @example "Work phone"
   */
  name: z.string().min(1).max(120).optional(),
  /**
   * `pending` until the first code is verified.
   *
   * Read-only: set by the server, ignored in requests.
   */
  status: z.enum(["pending", "active"]).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  lastUsedAt: timestampSchema.nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
});
