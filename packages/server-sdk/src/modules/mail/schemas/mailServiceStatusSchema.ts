import { z } from "zod";

/** `meta` of the answer of `GET /status`: `ok` and a version 1 of the contract. */
export const mailServiceStatusSchema: z.ZodObject<{
  status: z.ZodLiteral<"ok">;
  contractVersion: z.ZodString;
}> = z.object({
  status: z.literal("ok"),
  contractVersion: z.string().regex(/^1\.\d+\.\d+$/u),
});
