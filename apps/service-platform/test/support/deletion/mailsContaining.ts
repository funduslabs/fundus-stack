import { readMail, searchMails } from "@fundusstack/testing";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { MailSearch } from "./interfaces/MailSearch.ts";

/**
 * The mails to an address with that subject whose text contains something,
 * newest first. Operators' addresses are shared by the scenarios of a run, so
 * a subject alone does not tell their mails apart.
 */
export async function mailsContaining(world: PlatformWorld, search: MailSearch) {
  const found = (await searchMails(world.environment.mailpit, search.to)).filter(
    (mail) => mail.Subject === search.subject,
  );
  const mails = await Promise.all(found.map((mail) => readMail(world.environment.mailpit, mail.ID)));
  return mails.filter((mail) => mail.text.includes(search.text));
}
