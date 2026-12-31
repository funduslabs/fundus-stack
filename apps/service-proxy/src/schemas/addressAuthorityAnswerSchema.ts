import { z } from "zod";

/** What `service-platform` answers about an address: that it is blocked, or the certificate authority to trust. */
export const addressAuthorityAnswerSchema = z.union([
  z.object({
    /** No call of the tenant may be made to the origin. */
    isBlocked: z.literal(true),
  }),
  z.object({
    /** Calls may be made; a platform of a version without blocks does not say it. */
    isBlocked: z.literal(false).default(false),
    /** PEM of the registered authority; `null` when no service registered one for the origin. */
    certificateAuthority: z.string().min(1).nullable(),
  }),
]);
