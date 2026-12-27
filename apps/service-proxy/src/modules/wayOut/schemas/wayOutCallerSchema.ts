import { z } from "zod";

/** What `service-platform` says about the JWT of a call to the way out. */
export const wayOutCallerSchema = z.object({
  /** The tenant of the service that holds the JWT. */
  tenantId: z.uuid(),
  /** The customer service of that tenant the call names (`x-fundus-customer-service`), if it names one. */
  customerService: z
    .object({
      /** Its registered base URL; the call must stay on its origin. */
      url: z.url(),
      /** PEM of the authority of its server certificate. */
      certificateAuthority: z.string().min(1),
    })
    .optional(),
});
