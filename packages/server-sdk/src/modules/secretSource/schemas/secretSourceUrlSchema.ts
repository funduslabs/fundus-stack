import { z } from "zod";
import { secretSourceUrlOf } from "../services/secretSourceUrlOf.ts";

/**
 * zod schema of the URL a secret source is registered with: HTTPS, or HTTP
 * for an address inside the cluster (`isInternalAddress`), without user info,
 * query or fragment.
 */
export const secretSourceUrlSchema: z.ZodString = z.string().refine((url) => secretSourceUrlOf(url).isOk, {
  message: "Must be an https URL, or http inside the cluster, without user info, query or fragment",
});
