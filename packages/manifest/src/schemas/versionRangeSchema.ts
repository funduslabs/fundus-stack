import { z } from "zod";

/**
 * A version range within one major (ADR G-0016 §5.4): `<major>.x` for a
 * major from 1, or `^<major>.<minor>`; `^0.<minor>` is that minor alone.
 */
export const versionRangeSchema: z.ZodString = z
  .string()
  .regex(/^(?:[1-9]\d*\.x|\^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))$/u, "must be <major>.x or ^<major>.<minor>.");
