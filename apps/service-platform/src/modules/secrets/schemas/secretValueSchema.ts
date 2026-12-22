import { z } from "zod";
import { SECRET_VALUE_MAX_BYTES } from "../constants/SECRET_VALUE_MAX_BYTES.ts";

/** The value of a secret: text of up to 64 KiB. No message ever repeats it. */
export const secretValueSchema = z
  .string("The value must be text.")
  .refine((value) => !/\p{Surrogate}/u.test(value), "The value must be valid Unicode text.")
  .refine((value) => Buffer.byteLength(value, "utf8") <= SECRET_VALUE_MAX_BYTES, "At most 64 KiB.");
