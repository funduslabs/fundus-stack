import { z } from "zod";
import { parseSecretReference } from "../services/parseSecretReference.ts";
import type { IAzureKeyVaultSecretReference } from "../interfaces/IAzureKeyVaultSecretReference.ts";
import type { IVaultSecretReference } from "../interfaces/IVaultSecretReference.ts";

/**
 * zod schema for a secret reference in configuration or API input, such
 * as `vault://secret/mcp/github#token`. The parsed value is a
 * `SecretReference`.
 */
export const secretReferenceSchema: z.ZodPipe<
  z.ZodString,
  z.ZodTransform<IVaultSecretReference | IAzureKeyVaultSecretReference, string>
> = z.string().transform((text, context) => {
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
