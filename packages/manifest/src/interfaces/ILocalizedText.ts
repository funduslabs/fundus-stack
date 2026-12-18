import type { z } from "zod";
import type { localizedTextSchema } from "../schemas/localizedTextSchema.ts";

/**
 * A user-facing text by language tag, with at least `en` and `de` (ADR G-0016 §6).
 */
export interface ILocalizedText extends z.infer<ReturnType<typeof localizedTextSchema>> {}
