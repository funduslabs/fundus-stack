import type { IMail, IMailAddress } from "@fundusstack/server-sdk/mail";
import type { SendMailOptions } from "nodemailer";

/** An address of the contract as nodemailer takes it, with its display name when it has one. */
function addressOf(address: IMailAddress): SendMailOptions["from"] {
  return address.name === undefined ? address.address : { name: address.name, address: address.address };
}

/**
 * The message nodemailer sends for a mail of the platform: from its sender to
 * its recipient, with its subject, HTML and plain text together as
 * `multipart/alternative`, its language as `Content-Language`, and a
 * `Message-ID` made of its ID and the domain of the sender, so that the same
 * mail always has the same `Message-ID`, also when it is sent again.
 *
 * @param mail - The mail the platform posted.
 * @returns The message to send.
 */
export function messageOf(mail: IMail): SendMailOptions {
  const domain = mail.sender.address.split("@").at(-1) ?? "localhost";
  return {
    from: addressOf(mail.sender),
    to: addressOf(mail.recipient),
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    messageId: `<${mail.id}@${domain}>`,
    headers: { "Content-Language": mail.language },
    disableFileAccess: true,
    disableUrlAccess: true,
  };
}
