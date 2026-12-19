import type { z } from "zod";
import type { meUpdateDocumentSchema } from "../schemas/meUpdateDocumentSchema.ts";

/**
 * The preferences a user sets on their own account; an absent or
 * `undefined` member stays.
 */
export interface IUserPreferences extends Readonly<
  z.infer<typeof meUpdateDocumentSchema>["data"]["attributes"]
> {}
