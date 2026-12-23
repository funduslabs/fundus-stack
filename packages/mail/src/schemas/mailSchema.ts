import { z } from "zod";
import { mailAddressSchema } from "./mailAddressSchema.ts";

/**
 * One finished mail of the platform, as `POST /mails` of the contract carries
 * it: `data.id` and the attributes. Members the schema does not know are
 * dropped, so a mail of a later minor version is still read.
 */
export const mailSchema: z.ZodObject<{
  id: z.ZodUUID;
  kind: z.ZodString;
  sender: typeof mailAddressSchema;
  recipient: typeof mailAddressSchema;
  subject: z.ZodString;
  html: z.ZodString;
  text: z.ZodString;
  language: z.ZodString;
  expiresAt: z.ZodISODateTime;
}> = z.object({
  id: z.uuid(),
  kind: z
    .string()
    .min(1)
    .max(64)
    .regex(/^[a-z][a-z0-9-]*$/u),
  sender: mailAddressSchema,
  recipient: mailAddressSchema,
  subject: z.string().min(1).max(998),
  html: z.string().min(1).max(524_288),
  text: z.string().min(1).max(262_144),
  language: z
    .string()
    .max(35)
    .regex(/^[a-z]{2,3}(?:-[A-Za-z0-9]{1,8})*$/u),
  expiresAt: z.iso.datetime(),
});
