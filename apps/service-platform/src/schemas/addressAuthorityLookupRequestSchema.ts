import { z } from "zod";

/** What the gateway asks for: the tenant of the call and the origin of its URL. */
export const addressAuthorityLookupRequestSchema = z.object({
  /** The tenant the gateway makes the call for. */
  tenantId: z.uuid(),
  /** The origin of the URL as the URL standard serializes it (`URL.origin`). */
  origin: z.string().min(1),
});
