import type { IMailpitEndpoint } from "../interfaces/IMailpitEndpoint.ts";

/**
 * Deletes one message from Mailpit, so the next wait for a mail to the
 * same address finds only newer ones.
 *
 * @param mailpit - The Mailpit whose API the message is deleted through.
 * @param id - The Mailpit id of the message to delete.
 */
export async function deleteMail(mailpit: IMailpitEndpoint, id: string): Promise<void> {
  const response = await fetch(new URL("/api/v1/messages", mailpit.apiUrl), {
    method: "DELETE",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ IDs: [id] }),
  });
  if (!response.ok) throw new Error(`Mailpit answered ${response.status} when deleting message ${id}`);
}
