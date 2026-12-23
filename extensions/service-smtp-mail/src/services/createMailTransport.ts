import { createTransport, type Transporter } from "nodemailer";
import type { ISmtpConfig } from "../interfaces/ISmtpConfig.ts";

/** How long connecting, the greeting and an idle socket may take, so that a delivery ends within `SEND_TIMEOUT_MS`. */
const TIMEOUTS = { connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 8000 } as const;

/**
 * Creates the SMTP transport of `smtp`, as `service-platform` created it from
 * `platform.mail.smtp`, and with `isTlsRequired` also for STARTTLS: then
 * nodemailer sends STARTTLS even when the server does not offer it and gives
 * up when it fails, instead of going on in plain text. It connects per mail,
 * so a mail server that is down fails only the mails, not the start.
 *
 * @param smtp - The mail server of the configuration.
 * @returns The nodemailer transport.
 */
export function createMailTransport(smtp: ISmtpConfig): Transporter {
  return createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.tls === "implicit",
    requireTLS: smtp.isTlsRequired,
    ...TIMEOUTS,
    ...(smtp.user === undefined ? {} : { auth: { user: smtp.user, pass: smtp.password ?? "" } }),
  });
}
