import type { z } from "zod";
import type { secretSourceStateSchema } from "../schemas/secretSourceStateSchema.ts";

/** What a source answered when the platform asked for its status. */
export type ISecretSourceState = z.infer<typeof secretSourceStateSchema>;
