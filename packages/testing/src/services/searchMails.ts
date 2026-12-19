import type { IMailpitEndpoint } from "../interfaces/IMailpitEndpoint.ts";
import type { IMailpitSummary } from "../interfaces/IMailpitSummary.ts";
import { z } from "zod";

/** The part of the answer of Mailpit's search API the steps read; other members are kept. */
const searchResultSchema = z.looseObject({
  messages: z.array(z.looseObject({ ID: z.string(), Subject: z.string() })),
});

/**
 * Lists the messages to an address with Mailpit's search API, newest first.
 * Throws when Mailpit does not answer with success.
 *
 * @param mailpit - The Mailpit instance whose API is asked.
 * @param to - The recipient address to search for.
 * @returns Summaries of the matching messages, newest first.
 */
export async function searchMails(
  mailpit: IMailpitEndpoint,
  to: string,
): Promise<readonly IMailpitSummary[]> {
  const url = new URL("/api/v1/search", mailpit.apiUrl);
  url.searchParams.set("query", `to:"${to}"`);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Mailpit search answered ${response.status}`);
  return searchResultSchema.parse(await response.json()).messages;
}
