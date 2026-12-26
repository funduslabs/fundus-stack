import { parseSecretUri } from "@fundusstack/platform-sdk/secrets";
import { z } from "zod";

/** `filter[reference]`: references, comma-separated; none holds a comma itself. */
export const referencesFilterSchema = z
  .string()
  .refine(
    (value) => value.split(",").every((reference) => parseSecretUri(reference) !== undefined),
    "Each must be a reference: secret://<folder>/<NAME>.",
  );
