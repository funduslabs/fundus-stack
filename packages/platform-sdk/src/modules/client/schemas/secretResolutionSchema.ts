import { z } from "zod";
import { secretResolutionResultSchema } from "./secretResolutionResultSchema.ts";

/** zod schema of the answer of `POST /secret-resolutions`: one result per entry. */
export const secretResolutionSchema: z.ZodObject<{
  meta: z.ZodObject<{ secret: z.ZodArray<typeof secretResolutionResultSchema> }>;
}> = z.object({ meta: z.object({ secret: z.array(secretResolutionResultSchema) }) });
