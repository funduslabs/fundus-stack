import { z } from "zod";

/**
 * The OpenAPI component `RecoveryCodesMeta`.
 */
export const recoveryCodesMetaSchema = z.object({
  /**
   * Single-use recovery codes of one authenticator app, shown exactly once. Generating new ones invalidates the old codes of that app. At sign-in, a recovery code of any of the user's apps is accepted.
   */
  recoveryCodes: z.array(z.string()).min(10).max(10),
});
