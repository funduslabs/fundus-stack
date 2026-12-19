import { z } from "zod";
import { parseSecretReference } from "../services/parseSecretReference.ts";
import type { ISecretReference } from "../interfaces/ISecretReference.ts";

/**
 * zod schema for a secret reference in configuration or API input, such
 * as `vault://secret/mcp/github#token`. The parsed value is an
 * `ISecretReference`.
 */
export const secretReferenceSchema: z.ZodPipe<z.ZodString, z.ZodTransform<ISecretReference, string>> = z
  .string()
  .transform((text, context) => {
    const reference = parseSecretReference(text);
    if (reference === undefined) {
      context.addIssue({
        code: "custom",
        message: "Not a secret reference; use vault://<mount>/<path>[?version=<n>]#<field>",
      });
      return z.NEVER;
    }
    return reference;
  });
