import { z } from "zod";

/**
 * The OpenAPI component `UserCreateMeta`.
 */
export const userCreateMetaSchema = z.object({
  /**
   * `false` creates the user without a welcome email, for bulk provisioning (SCIM). The user can still sign in with an email code.
   *
   * @default true
   */
  sendWelcomeEmail: z.boolean().optional(),
});
