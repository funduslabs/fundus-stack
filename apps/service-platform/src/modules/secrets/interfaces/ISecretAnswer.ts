import type { z } from "zod";
import type { secretResolutionResultSchema } from "../schemas/secretResolutionResultSchema.ts";

/** The value of one secret a service asked for, or why it gets none. */
export type ISecretAnswer = z.infer<typeof secretResolutionResultSchema>;
