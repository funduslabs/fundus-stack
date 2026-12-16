import { z } from "zod";
import { hostAddressSchema } from "../shared/schemas/hostAddressSchema.ts";

/**
 * zod schema of `platform.setup`, the section of a self-hosted installation
 * (vault: Tenancy, Setup of a self-hosted installation). The first start
 * creates the one tenant from it and invites its owner. `organisation` and
 * `ownerEmail` are used only then; `address` is applied at every start.
 */
export const setupConfigSchema = z.strictObject({
  /** The address of the tenant, `host` or `host:port` as in the `Host` header, in lower case. */
  address: hostAddressSchema,
  /** The name of the organisation. */
  organisation: z.string().trim().min(1).max(120),
  /** The email address of the first owner, who gets the invitation. */
  ownerEmail: z.email().transform((address) => address.toLowerCase()),
});
