import { isSecretName } from "@fundusstack/platform-sdk/secrets";
import { z } from "zod";

/** The name of a secret: a valid name of an environment variable. */
export const secretNameSchema = z
  .string()
  .refine(isSecretName, "Use capital letters, digits and underscores, not starting with a digit.");
