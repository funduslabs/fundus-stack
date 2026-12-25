import { z } from "zod";
import { endedDemoSchema } from "./endedDemoSchema.ts";

/** The stored address of a tenant in the answer of the platform's lookup `address`. */
export const tenantAddressSchema: z.ZodObject<{
  address: z.ZodLiteral<"tenant">;
  tenantId: z.ZodString;
  isSuspended: z.ZodBoolean;
  endedDemo: z.ZodCatch<z.ZodOptional<typeof endedDemoSchema>>;
}> = z.object({
  address: z.literal("tenant"),
  tenantId: z.string().min(1),
  /** Whether an operator suspended the tenant: its address then answers `403`. */
  isSuspended: z.boolean(),
  /**
   * Present for a demo that has ended, also while it is being deleted and
   * `isSuspended` is false. A platform of another version may send none or one
   * this gateway cannot read: the address then answers as without it.
   */
  endedDemo: endedDemoSchema.optional().catch(undefined),
});
