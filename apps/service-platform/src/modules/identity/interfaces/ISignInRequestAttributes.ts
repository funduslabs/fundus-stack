import type { z } from "zod";
import type { signInsCreateAttributesSchema } from "../schemas/signInsCreateAttributesSchema.ts";

/**
 * The attributes of a new sign-in, as validated.
 */
export type ISignInRequestAttributes = z.infer<typeof signInsCreateAttributesSchema>;
