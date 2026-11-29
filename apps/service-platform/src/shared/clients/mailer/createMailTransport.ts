import { createTransport } from "nodemailer";
import type { PlatformConfig } from "../../../config/interfaces/PlatformConfig.ts";
import type { MailTransport } from "./interfaces/MailTransport.ts";

/**
 * Creates the SMTP transport of `platform.mail.smtp`. It connects per mail,
 * so a mail server that is down only fails the mails, not the start.
 */
export function createMailTransport(config: PlatformConfig): MailTransport {
  const { smtp } = config.mail;
  return createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.tls === "implicit",
    ...(smtp.user === undefined ? {} : { auth: { user: smtp.user, pass: smtp.password ?? "" } }),
  });
}
