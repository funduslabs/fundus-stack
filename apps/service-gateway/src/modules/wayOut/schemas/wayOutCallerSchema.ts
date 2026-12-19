import { z } from "zod";

/** What `service-platform` says about the JWT of a call to the way out. */
export const wayOutCallerSchema: z.ZodObject<{ tenantId: z.ZodUUID }> = z.object({
  /** The tenant of the service that holds the JWT. */
  tenantId: z.uuid(),
});
