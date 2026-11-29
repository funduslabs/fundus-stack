/**
 * @file The mail client: sign-in codes and invitations go out through
 * `sendMail`.
 */
export type { MailTransport } from "./interfaces/MailTransport.ts";
export { createMailTransport } from "./createMailTransport.ts";
export { sendMail } from "./sendMail.ts";
