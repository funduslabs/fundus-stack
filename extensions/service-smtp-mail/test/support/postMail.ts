import type { IMail } from "@fundusstack/server-sdk/mail";
import { SIGNING_SECRET } from "./constants.ts";
import { documentOf } from "./documentOf.ts";
import { exchange } from "./exchange.ts";
import type { IExchange } from "./interfaces/IExchange.ts";
import type { IMailWorld } from "./interfaces/IMailWorld.ts";
import { signedHeadersOf } from "./signedHeadersOf.ts";

/**
 * Posts a mail as the platform does: its document, signed with the secret, its ID as `webhook-id`.
 *
 * @param world - The world of the scenario, with its service.
 * @param mail - The mail.
 * @param secret - The secret to sign with; the shared one by default.
 * @returns The exchange.
 */
export function postMail(world: IMailWorld, mail: IMail, secret = SIGNING_SECRET): Promise<IExchange> {
  const body = documentOf(mail);
  return exchange(world, {
    method: "POST",
    path: "/mails",
    headers: {
      "content-type": "application/vnd.api+json",
      ...signedHeadersOf({ id: mail.id, body, secret }),
    },
    body,
  });
}
