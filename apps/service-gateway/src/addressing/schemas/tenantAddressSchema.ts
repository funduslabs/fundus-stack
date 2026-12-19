import { z } from "zod";

/** The stored address of a tenant in the answer of the platform's lookup `address`. */
export const tenantAddressSchema: z.ZodObject<{
  address: z.ZodLiteral<"tenant">;
  tenantId: z.ZodString;
  isSuspended: z.ZodBoolean;
}> = z.object({
  address: z.literal("tenant"),
  tenantId: z.string().min(1),
  /** Whether an operator suspended the tenant: its address then answers `403`. */
  isSuspended: z.boolean(),
});
