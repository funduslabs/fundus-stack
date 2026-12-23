import { z } from "zod";

/** What the service reads of an error of nodemailer: its code (`EAUTH`, `EENVELOPE`, …) and the reply code of the mail server. */
export const smtpFailureSchema = z.object({
  /** The code nodemailer gives the failure. */
  code: z.string().optional(),
  /** The three-digit reply of the mail server, when it answered. */
  responseCode: z.number().int().optional(),
});
