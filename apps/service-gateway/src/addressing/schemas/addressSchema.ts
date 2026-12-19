import { z } from "zod";
import { operatorAddressSchema } from "./operatorAddressSchema.ts";
import { tenantAddressSchema } from "./tenantAddressSchema.ts";

/** The answer of the platform's lookup `address`. */
export const addressSchema: z.ZodDiscriminatedUnion<
  [typeof operatorAddressSchema, typeof tenantAddressSchema],
  "address"
> = z.discriminatedUnion("address", [operatorAddressSchema, tenantAddressSchema]);
