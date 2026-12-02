import { z } from "zod";
import { isNormalizedPath } from "../isNormalizedPath.ts";

/** An absolute path below a mount point, in normalized form (ADR G-0016 §6.1.7). */
export const pathSchema = z
  .string()
  .max(1000)
  .refine(isNormalizedPath, "must be an absolute path in normalized form.");
