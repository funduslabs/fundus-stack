import type { z } from "zod";
import type { secretResolutionResultSchema } from "../schemas/secretResolutionResultSchema.ts";

/** One result of `POST /secret-resolutions`: the value of an entry, or why there is none. */
export type ISecretResolutionResult = z.infer<typeof secretResolutionResultSchema>;
