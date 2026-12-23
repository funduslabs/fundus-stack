import { z } from "zod";
import { mailServiceConfigSchema } from "./mailServiceConfigSchema.ts";

/** Outgoing mail: sign-in codes, invitations, welcome mails and the reminder of deletions. */
export const mailConfigSchema = z
  .object({
    /** Sender of every mail, an address or `Name <address>`. */
    from: z.string().min(1).default("Fundus <no-reply@localhost>"),
    /**
     * The language of the mails to operators, who belong to no organization
     * and choose no language of their own: sign-in codes on the operator
     * address and the reminder of deletions.
     */
    operatorLanguage: z.enum(["en", "de"]).default("en"),
    /**
     * The mail service every mail is handed to through the encrypted queue of
     * the platform, retried until it expires. Without it, mails go to `smtp`
     * with one attempt, until the SMTP settings are removed.
     */
    service: mailServiceConfigSchema.optional(),
    /** The SMTP server mails are handed to while no `service` is set. */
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
