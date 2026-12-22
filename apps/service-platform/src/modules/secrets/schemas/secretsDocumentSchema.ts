import { z } from "zod";
import { secretsSchema } from "./secretsSchema.ts";

/** The OpenAPI component `SecretsDocument`. */
export const secretsDocumentSchema = z.object({
  data: secretsSchema,
});
