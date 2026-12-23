/**
 * What became of a mail the platform posted, the attribute `outcome` of the
 * counter `fundus.smtp-mail.mails`: handed to the mail server, answered as a
 * known ID without sending it again, refused for good by the mail server, or
 * not sent now.
 */
export type IMailOutcome = "sent" | "duplicate" | "refused" | "failed";
