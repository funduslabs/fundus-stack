import { z } from "zod";

/** Outgoing mail: sign-in codes and invitations. */
export const mailConfigSchema = z
  .object({
    /** Sender of every mail. */
    from: z.string().min(1).default("Fundus <no-reply@localhost>"),
    /** The SMTP server mails are handed to. */
    smtp: z
      .object({
        /** Host name of the SMTP server. */
        host: z.string().min(1).default("localhost"),
        /** Port of the SMTP server. */
        port: z.number().int().positive().default(587),
        /** Use TLS from the start (port 465); otherwise STARTTLS when the server offers it. */
        tls: z.enum(["implicit", "starttls"]).default("starttls"),
        /** User name, when the server needs authentication. */
        user: z.string().min(1).optional(),
        /** Password of `user`, a reference such as `${env:NAME}`. */
        password: z.string().min(1).optional(),
      })
      .prefault({}),
  })
  .prefault({});
