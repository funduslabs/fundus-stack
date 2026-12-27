import { z } from "zod";

/** What the proxy asks for: the tenant of the call and the origin of its URL. */
export const addressAuthorityLookupRequestSchema = z.object({
  /** The tenant the proxy makes the call for. */
  tenantId: z.uuid(),
  /** The origin of the URL as the URL standard serializes it (`URL.origin`). */
  origin: z.string().min(1),
});
