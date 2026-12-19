import type { IMailMessage } from "../interfaces/IMailMessage.ts";
import type { IMailpitEndpoint } from "../interfaces/IMailpitEndpoint.ts";
import type { IMailpitMessage } from "../interfaces/IMailpitMessage.ts";
import { z } from "zod";

/** The part of a message of Mailpit's message API the steps read. */
const messageSchema: z.ZodType<IMailpitMessage> = z.looseObject({
  ID: z.string(),
  Subject: z.string(),
  To: z.array(z.looseObject({ Address: z.string() })),
  Text: z.string(),
  HTML: z.string(),
});

/**
 * Reads one message with subject, recipients and bodies from Mailpit.
 * Throws when Mailpit does not answer with success.
 *
 * @param mailpit - The Mailpit instance whose API is asked.
 * @param id - Mailpit's ID of the message, as a search returns it.
 * @returns The message with its recipients' addresses and its text and HTML bodies.
 */
export async function readMail(mailpit: IMailpitEndpoint, id: string): Promise<IMailMessage> {
  const response = await fetch(new URL(`/api/v1/message/${encodeURIComponent(id)}`, mailpit.apiUrl));
  if (!response.ok) throw new Error(`Mailpit answered ${response.status} for message ${id}`);
  const message = messageSchema.parse(await response.json());
  return {
    id: message.ID,
    subject: message.Subject,
    to: message.To.map((recipient) => recipient.Address),
    text: message.Text,
    html: message.HTML,
  };
}
