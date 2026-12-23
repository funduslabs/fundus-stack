import { z } from "zod";

/** The mail server the service hands every mail to, as `service-platform` reached it with `platform.mail.smtp` before. */
export const smtpConfigSchema = z.object({
  /** Host name of the SMTP server. */
  host: z.string().min(1),
  /** Port of the SMTP server: 587 for STARTTLS, 465 for implicit TLS. */
  port: z.number().int().positive().max(65_535).default(587),
  /** `implicit`: TLS from the start (port 465); `starttls`: plain first, then upgraded with STARTTLS. */
  tls: z.enum(["implicit", "starttls"]).default("starttls"),
  /**
   * Whether every mail must go over TLS. With `starttls`, a server that offers
   * no STARTTLS or fails it gets no mail, and the platform tries again later;
   * `false` sends in plain text to such a server, which the service warns about at start.
   */
  isTlsRequired: z.boolean().default(true),
  /** User name, when the server needs authentication. */
  user: z.string().min(1).optional(),
  /** Password of `user`: a reference such as `${env:SMTP_PASSWORD}` or `${file:/run/secrets/smtp-password}`. */
  password: z.string().min(1).optional(),
});
