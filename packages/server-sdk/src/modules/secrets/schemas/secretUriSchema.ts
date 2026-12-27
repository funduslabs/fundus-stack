import { z } from "zod";
import { parseSecretUri } from "@fundusstack/platform-sdk/secrets";
import type { ISecretUri } from "@fundusstack/platform-sdk/secrets";

/**
 * zod schema for a secret reference in configuration or API input, such as
 * `secret://payments/db/DB_PASSWORD`. The parsed value is an `ISecretUri`.
 */
export const secretUriSchema: z.ZodPipe<z.ZodString, z.ZodTransform<ISecretUri, string>> = z
  .string()
  .transform((text, context) => {
    const uri = parseSecretUri(text);
    if (uri === undefined) {
      context.addIssue({ code: "custom", message: "Not a secret reference; use secret://<folder>/<NAME>" });
      return z.NEVER;
    }
    return uri;
  });
