import { attemptSync, err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { z } from "zod";
import type { IMail } from "../interfaces/IMail.ts";
import type { IReceiveMailArgs } from "../interfaces/IReceiveMailArgs.ts";
import { mailDocumentSchema } from "../schemas/mailDocumentSchema.ts";
import { mailSchema } from "../schemas/mailSchema.ts";
import { isMailExpired } from "./isMailExpired.ts";
import { verifyMailServiceRequest } from "./verifyMailServiceRequest.ts";

/**
 * Reads a `POST /mails` the way the contract asks of a mail service: the
 * signature first (`verifyMailServiceRequest`), then the document, whose
 * `data.id` must equal `webhook-id`, then the expiry. Members it does not know
 * are dropped. Whether the ID is known already, and so must not be sent again,
 * only the mail service can tell. No error repeats the content or an address.
 *
 * @param input - The headers and the raw body of the request, the signing secret, and the moment of receipt.
 * @returns The mail to deliver; or `unauthenticated` (`401`), `invalid_request` (`400`) or `mail_expired` (`422`).
 */
export function receiveMail(
  input: IReceiveMailArgs,
): IResult<IMail, IError<"unauthenticated" | "invalid_request" | "mail_expired">> {
  const verified = verifyMailServiceRequest(input);
  if (!verified.isOk) return verified;
  const json = attemptSync((): unknown => JSON.parse(input.body));
  const document = mailDocumentSchema.safeParse(json.isOk ? json.value : undefined);
  if (!document.success) return malformed(pointerOf(document.error, ""));
  const { id, attributes } = document.data.data;
  const mail = mailSchema.safeParse({ ...attributes, id });
  if (!mail.success) return malformed(pointerOf(mail.error, "/data/attributes"));
  if (mail.data.id !== verified.value)
    return malformed("/data/id", "The ID of the mail differs from webhook-id.");
  if (isMailExpired(mail.data, input.now)) {
    return err({ code: "mail_expired", detail: "The mail expired before the mail service received it." });
  }
  return ok(mail.data);
}

/** `invalid_request` for the member at `pointer`. */
function malformed(
  pointer: string,
  detail = "The document of the mail is malformed.",
): IResult<never, IError<"invalid_request">> {
  return err({ code: "invalid_request", detail, source: { pointer } });
}

/** The JSON pointer of the first member a schema refused, below `base`; `id` of a mail is `/data/id`. */
function pointerOf(error: z.ZodError, base: string): string {
  const path = error.issues[0]?.path ?? [];
  if (base !== "" && path[0] === "id") return "/data/id";
  return `${base}${path.map((key) => `/${String(key)}`).join("")}`;
}
