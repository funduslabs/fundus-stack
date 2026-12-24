import type { z } from "zod";
import type { demoPersonSchema } from "../schemas/demoPersonSchema.ts";

/**
 * An owner of a demo: the invented one it is created with, or the real one who gets it.
 */
export type IDemoPerson = z.infer<typeof demoPersonSchema>;
