import type { MailMessage } from "../interfaces/MailMessage.ts";
import type { MailpitEndpoint } from "../interfaces/MailpitEndpoint.ts";
import type { MailpitMessage } from "../interfaces/MailpitMessage.ts";

/**
 * Reads one message with subject, recipients and bodies from Mailpit.
 */
export async function readMail(mailpit: MailpitEndpoint, id: string): Promise<MailMessage> {
  const response = await fetch(new URL(`/api/v1/message/${encodeURIComponent(id)}`, mailpit.apiUrl));
  if (!response.ok) throw new Error(`Mailpit answered ${response.status} for message ${id}`);
  const message = (await response.json()) as MailpitMessage;
  return {
    id: message.ID,
    subject: message.Subject,
    to: message.To.map((recipient) => recipient.Address),
    text: message.Text,
    html: message.HTML,
  };
}
