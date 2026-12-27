import { z } from "zod";

/** zod schema of a `resources` or `subject-resources` resource: only its `id` is read. */
export const authzResourceSchema: z.ZodType<{ readonly id: string }> = z.object({ id: z.string() });
