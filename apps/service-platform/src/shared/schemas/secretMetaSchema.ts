import { z } from "zod";

/**
 * The OpenAPI component `SecretMeta`.
 */
export const secretMetaSchema = z.object({
  /**
   * Shown exactly once.
   */
  secret: z.string(),
});
