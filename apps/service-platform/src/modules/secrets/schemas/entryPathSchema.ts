import { isSecretPath } from "@fundusstack/platform-sdk/secrets";
import { z } from "zod";

/** A path inside a source, below the folder it backs; `/` for the folder itself. */
export const entryPathSchema = z.string().refine(isSecretPath, "Use / or /<folder>/<folder>.");
