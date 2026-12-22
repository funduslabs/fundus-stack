import { z } from "zod";

/** zod schema of one result of `POST /secret-resolutions`: the value of an entry, or why there is none. */
export const secretResolutionResultSchema: z.ZodObject<{
  reference: z.ZodExactOptional<z.ZodString>;
  declaredName: z.ZodExactOptional<z.ZodString>;
  value: z.ZodExactOptional<z.ZodString>;
  version: z.ZodExactOptional<z.ZodString>;
  error: z.ZodExactOptional<z.ZodObject<{ status: z.ZodString; code: z.ZodString; detail: z.ZodString }>>;
}> = z.object({
  reference: z.string().exactOptional(),
  declaredName: z.string().exactOptional(),
  value: z.string().exactOptional(),
  version: z.string().exactOptional(),
  error: z.object({ status: z.string(), code: z.string(), detail: z.string() }).exactOptional(),
});
