import { z } from "zod";
import { parseSecretReference } from "./parseSecretReference.ts";

/**
 * zod schema for a secret reference in configuration or API input, such
 * as `vault://secret/mcp/github#token`. The parsed value is a
 * `SecretReference`.
 */
export const secretReferenceSchema = z.string().transform((text, context) => {
  const reference = parseSecretReference(text);
  if (reference === undefined) {
    context.addIssue({
      code: "custom",
      message:
        "Not a secret reference; use vault://<mount>/<path>[?version=<n>]#<field> or azkv://<vault>/<secret>[/<version>]",
    });
    return z.NEVER;
  }
  return reference;
});
