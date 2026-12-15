import { z } from "zod";

/**
 * The slug of a local module: lower-case words joined by `-`, like the slug
 * of a product or a customer module, at most 63 characters. It names the
 * module it replaces or a new one; `platform` is the host's own.
 */
export const localModuleSlugSchema = z
  .string()
  .max(63)
  .regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u)
  .refine((slug) => slug !== "platform", "The slug platform is the host's own.");
