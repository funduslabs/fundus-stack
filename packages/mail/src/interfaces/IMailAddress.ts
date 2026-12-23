import type { z } from "zod";
import type { mailAddressSchema } from "../schemas/mailAddressSchema.ts";

/** An address of a mail and its optional display name. */
export type IMailAddress = z.infer<typeof mailAddressSchema>;
