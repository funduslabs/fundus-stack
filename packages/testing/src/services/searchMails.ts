import type { MailpitEndpoint } from "../interfaces/MailpitEndpoint.ts";
import type { MailpitSummary } from "../interfaces/MailpitSummary.ts";

/**
 * Lists the messages to an address with Mailpit's search API, newest first.
 */
export async function searchMails(mailpit: MailpitEndpoint, to: string): Promise<readonly MailpitSummary[]> {
  const url = new URL("/api/v1/search", mailpit.apiUrl);
  url.searchParams.set("query", `to:"${to}"`);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Mailpit search answered ${response.status}`);
  const result = (await response.json()) as { readonly messages: readonly MailpitSummary[] };
  return result.messages;
}
