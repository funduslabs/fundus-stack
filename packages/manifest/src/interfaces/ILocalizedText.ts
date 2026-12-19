import type { z } from "zod";
import type { localizedTextSchema } from "../schemas/localizedTextSchema.ts";

/**
 * A user-facing text by language tag, with at least `en` and `de`.
 */
export interface ILocalizedText extends z.infer<ReturnType<typeof localizedTextSchema>> {}
