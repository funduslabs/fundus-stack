import { z } from "zod";
import { localizedTextSchema } from "./localizedTextSchema.ts";

/** The OpenAPI component `DeclaredSecret`: a secret the manifest of a service declares. */
export const declaredSecretSchema = z.object({
  name: z.string(),
  description: localizedTextSchema,
});
