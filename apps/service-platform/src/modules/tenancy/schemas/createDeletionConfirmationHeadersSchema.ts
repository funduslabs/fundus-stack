import { z } from "zod";

/**
 * Header parameters of `createDeletionConfirmation` (POST /deletion-confirmations).
 */
export const createDeletionConfirmationHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
