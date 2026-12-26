import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { receiveMail } from "@fundusstack/server-sdk/mail";
import type { IAcceptedMail } from "../interfaces/IAcceptedMail.ts";
import type { IAcceptMailArgs } from "../interfaces/IAcceptMailArgs.ts";
import type { IRefusedMail } from "../interfaces/IRefusedMail.ts";
import { deliverMail } from "./deliverMail.ts";
import { headersOf } from "./headersOf.ts";
import { readMailBody } from "./readMailBody.ts";

/**
 * Takes one `POST /mails` as the contract asks: reads the raw body, checks
 * the signature, the document and the expiry with `receiveMail` of
 * `@fundusstack/server-sdk/mail`, and hands the mail to the mail server once per ID
 * (`ISentMails`).
 *
 * @param input - The request, the signing secret, the transport and the memory of sent mails.
 * @returns The outcome and the kind, or the answer of the contract with the kind when it is known.
 */
export async function acceptMail(input: IAcceptMailArgs): Promise<IResult<IAcceptedMail, IRefusedMail>> {
  const body = await readMailBody(input.request);
  if (!body.isOk) return err({ error: body.error });
  const mail = receiveMail({
    secret: input.secret,
    headers: headersOf(input.request.headers),
    body: body.value,
  });
  if (!mail.isOk) return err({ error: mail.error });
  const { kind } = mail.value;
  const delivered = await input.sentMails.deliverOnce({
    id: mail.value.id,
    expiresAt: new Date(mail.value.expiresAt),
    deliver: () => deliverMail(input.transport, mail.value),
  });
  return delivered.isOk ? ok({ outcome: delivered.value, kind }) : err({ error: delivered.error, kind });
}
