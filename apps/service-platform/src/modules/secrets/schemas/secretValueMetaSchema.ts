import { z } from "zod";

/** The OpenAPI component `SecretValueMeta`: the value of a revealed secret. */
export const secretValueMetaSchema = z.object({
  /** The value. */
  secret: z.string(),
});
