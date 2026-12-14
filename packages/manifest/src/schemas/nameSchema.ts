import { z } from "zod";

/** A name inside a namespace, such as a permission name: lower-case words joined by `_`. */
export const nameSchema: z.ZodString = z.string().regex(/^[a-z][a-z0-9_]*$/u, "must be snake_case.");
