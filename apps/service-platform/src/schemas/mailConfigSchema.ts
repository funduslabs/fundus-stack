import { z } from "zod";
import { mailServiceConfigSchema } from "./mailServiceConfigSchema.ts";

/** Outgoing mail: sign-in codes, invitations, welcome mails and the reminder of deletions. */
export const mailConfigSchema = z.object({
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
   * the platform, retried until it expires. Required: without it nobody
   * can sign in.
   */
  service: mailServiceConfigSchema,
});
