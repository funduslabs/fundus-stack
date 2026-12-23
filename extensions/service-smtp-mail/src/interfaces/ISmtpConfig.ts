import type { z } from "zod";
import type { smtpConfigSchema } from "../schemas/smtpConfigSchema.ts";

/** The mail server of the configuration, `extensions.smtp-mail.smtp`. */
export type ISmtpConfig = z.infer<typeof smtpConfigSchema>;
