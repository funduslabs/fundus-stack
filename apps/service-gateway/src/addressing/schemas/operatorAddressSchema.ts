import { z } from "zod";

/** The operator address in the answer of the platform's lookup `address`. */
export const operatorAddressSchema: z.ZodObject<{ address: z.ZodLiteral<"operator"> }> = z.object({
  address: z.literal("operator"),
});
