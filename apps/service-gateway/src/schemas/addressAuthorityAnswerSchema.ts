import { z } from "zod";

/** What `service-platform` answers about the certificate authority of an address. */
export const addressAuthorityAnswerSchema = z.object({
  /** PEM of the registered authority; `null` when no service registered one for the origin. */
  certificateAuthority: z.string().min(1).nullable(),
});
