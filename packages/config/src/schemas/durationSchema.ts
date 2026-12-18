import { z } from "zod";
import { parseDuration } from "../services/parseDuration.ts";

/**
 * zod schema for a duration in `fundus.config.yaml`, such as `10m`. The
 * parsed value is the duration in milliseconds.
 */
export const durationSchema: z.ZodPipe<z.ZodString, z.ZodTransform<number, string>> = z
  .string()
  .transform((text, context) => {
    const milliseconds = parseDuration(text);
    if (milliseconds === undefined) {
      context.addIssue({
        code: "custom",
        message: `"${text}" is not a duration; use e.g. 500ms, 30s, 10m, 8h, 30d or 1h30m`,
      });
      return z.NEVER;
    }
    return milliseconds;
  });
