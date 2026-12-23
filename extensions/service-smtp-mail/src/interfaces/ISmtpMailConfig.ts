import type { z } from "zod";
import type { smtpMailConfigSchema } from "../schemas/smtpMailConfigSchema.ts";

/** The configuration of the SMTP mail service, `extensions.smtp-mail` of `fundus.config.yaml`. */
export type ISmtpMailConfig = z.infer<typeof smtpMailConfigSchema>;
