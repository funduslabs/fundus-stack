import { z } from "zod";
import { secretBindingsSchema } from "./secretBindingsSchema.ts";

/** The OpenAPI component `SecretBindingsDocument`. */
export const secretBindingsDocumentSchema = z.object({
  data: secretBindingsSchema,
});
