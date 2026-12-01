import { z } from "zod";
import { clientRegistrationRequestSchema } from "./clientRegistrationRequestSchema.ts";

/**
 * The OpenAPI component `ClientRegistrationResponse`.
 */
export const clientRegistrationResponseSchema = z.intersection(
  clientRegistrationRequestSchema,
  z.object({
    /**
     * The id of the `applications` resource in `/organization/applications`.
     *
     * @example "app_2Lq8aRk0vY"
     */
    client_id: z.string(),
    client_id_issued_at: z.int(),
    /**
     * Confidential clients only; shown exactly once.
     */
    client_secret: z.string().optional(),
    /**
     * Confidential clients only; secrets do not expire.
     */
    client_secret_expires_at: z.literal(0).optional(),
  }),
);
