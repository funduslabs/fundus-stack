/**
 * The raw source of a message in Mailpit, with its headers and MIME parts.
 *
 * @param apiUrl - The base URL of the API of Mailpit.
 * @param id - The ID of the message in Mailpit.
 * @returns The source of the message.
 */
export async function mailpitRaw(apiUrl: string, id: string): Promise<string> {
  const response = await fetch(`${apiUrl}/api/v1/message/${encodeURIComponent(id)}/raw`);
  if (!response.ok) throw new Error(`Mailpit answered ${response.status} for the source of message ${id}`);
  return response.text();
}
