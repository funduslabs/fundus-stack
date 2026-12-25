import type { z } from "zod";
import type { logoAnswerSchema } from "../schemas/logoAnswerSchema.ts";

/** What the child process that converts a logo answers. */
export type ILogoAnswer = z.infer<typeof logoAnswerSchema>;
