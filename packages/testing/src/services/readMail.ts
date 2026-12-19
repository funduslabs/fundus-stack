import type { IMailMessage } from "../interfaces/IMailMessage.ts";
import type { IMailpitEndpoint } from "../interfaces/IMailpitEndpoint.ts";
import type { IMailpitMessage } from "../interfaces/IMailpitMessage.ts";

/**
 * Reads one message with subject, recipients and bodies from Mailpit.
 */
export async function readMail(mailpit: IMailpitEndpoint, id: string): Promise<IMailMessage> {
  const response = await fetch(new URL(`/api/v1/message/${encodeURIComponent(id)}`, mailpit.apiUrl));
  if (!response.ok) throw new Error(`Mailpit answered ${response.status} for message ${id}`);
  const message = (await response.json()) as IMailpitMessage;
  return {
    id: message.ID,
    subject: message.Subject,
    to: message.To.map((recipient) => recipient.Address),
    text: message.Text,
    html: message.HTML,
  };
}
