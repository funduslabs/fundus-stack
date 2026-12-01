import { z } from "zod";
import { usersSchema } from "./usersSchema.ts";

/**
 * The OpenAPI component `UsersDocument`.
 */
export const usersDocumentSchema = z.object({
  data: usersSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
