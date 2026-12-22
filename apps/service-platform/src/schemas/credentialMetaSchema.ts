import { z } from "zod";

/**
 * The OpenAPI component `CredentialMeta`.
 */
export const credentialMetaSchema = z.object({
  /**
   * Shown exactly once.
   */
  credential: z.string(),
});
