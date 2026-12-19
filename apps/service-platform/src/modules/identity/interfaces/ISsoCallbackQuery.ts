import type { z } from "zod";
import type { ssoCallbackQuerySchema } from "../schemas/ssoCallbackQuerySchema.ts";

/**
 * The query of the callback of single sign-on, as validated.
 */
export type ISsoCallbackQuery = z.infer<typeof ssoCallbackQuerySchema>;
