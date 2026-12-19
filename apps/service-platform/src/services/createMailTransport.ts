import { createTransport } from "nodemailer";
import type { IPlatformConfig } from "../interfaces/IPlatformConfig.ts";
import type { Transporter } from "nodemailer";

/**
 * Creates the SMTP transport of `platform.mail.smtp`. It connects per mail,
 * so a mail server that is down only fails the mails, not the start.
 *
 * @param config - The configuration of the platform, with its SMTP server.
 * @returns The nodemailer transport.
 */
export function createMailTransport(config: IPlatformConfig): Transporter {
  const { smtp } = config.mail;
  return createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.tls === "implicit",
    ...(smtp.user === undefined ? {} : { auth: { user: smtp.user, pass: smtp.password ?? "" } }),
  });
}
