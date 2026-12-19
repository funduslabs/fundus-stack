import type { z } from "zod";
import type { tenantAddressSchema } from "../schemas/tenantAddressSchema.ts";

/** The stored address of a tenant (`tenantAddressSchema`). */
export interface ITenantAddress extends Readonly<z.infer<typeof tenantAddressSchema>> {}
