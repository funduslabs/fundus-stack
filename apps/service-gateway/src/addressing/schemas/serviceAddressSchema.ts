import { z } from "zod";

/** The address of one service (`platform.serviceAddresses`) in the answer of the platform's lookup `address`. */
export const serviceAddressSchema: z.ZodObject<{
  address: z.ZodLiteral<"service">;
  slug: z.ZodString;
  url: z.ZodURL;
}> = z.object({
  address: z.literal("service"),
  /** The slug of the service, the only one that is served there (`/api/<slug>/…`). */
  slug: z
    .string()
    .regex(/^[a-z][a-z0-9-]*$/u)
    .refine((slug) => slug !== "platform" && !slug.startsWith("x-")),
  /** The internal URL of the service, to which the path below `/api/<slug>` is appended. */
  url: z.url({ protocol: /^https?$/u }),
});
