import { z } from "zod";
import { isNormalizedPath } from "../isNormalizedPath.ts";
import { plainPathPattern } from "../plainPathPattern.ts";

/**
 * An absolute path below a mount point, in normalized form (ADR G-0016
 * §6.1.7) and without percent-encoding.
 */
export const pathSchema: z.ZodString = z
  .string()
  .max(1000)
  .refine(
    (path) => plainPathPattern.test(path) && isNormalizedPath(path),
    "must be an absolute path in normalized form without percent-encoding.",
  );
