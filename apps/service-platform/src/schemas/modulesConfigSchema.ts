import { z } from "zod";
import { moduleConfigSchema } from "./moduleConfigSchema.ts";

/**
 * The modules of the installation that belong to no product. Every tenant
 * has them, without an operator enabling them.
 */
export const modulesConfigSchema = z
  .array(moduleConfigSchema)
  .default([])
  .refine(
    (modules) => new Set(modules.map((module) => module.slug)).size === modules.length,
    "Every module slug may appear once.",
  );
