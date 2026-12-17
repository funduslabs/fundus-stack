import { z } from "zod";
import { productCredentialResponseSchema } from "./productCredentialResponseSchema.ts";
import { userTokenResponseSchema } from "./userTokenResponseSchema.ts";

/**
 * Response 200 of `token`.
 */
export const tokenResponse200Schema = z.union([userTokenResponseSchema, productCredentialResponseSchema]);
