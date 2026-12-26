import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { createMailServiceClient, type IMailServiceClient } from "@fundusstack/server-sdk/mail";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { testMailOf } from "./testMailOf.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/** Statuses that say nothing serves the contract at the address. */
const NOT_THERE_STATUSES = [404, 405, 410] as const;

/**
 * Sends a test mail (`testMailOf`) straight to the mail service of
 * `platform.mail.service`, past the queue, and says whether the mail
 * service accepted it. It first asks `GET /status`, so it tells apart
 * a wrong address (nothing answers, or nothing there speaks the contract),
 * a wrong secret (the signature is refused), a mail service that cannot
 * accept mails now, and a mail it refuses for good. Accepted means handed
 * over, not delivered.
 *
 * @param to - The address the test mail goes to.
 * @returns What happened, to print, or the error whose `detail` names the cause.
 */
export async function sendTestMail(to: string): Promise<IResult<string, IRequestError>> {
  const { mail, durations } = usePlatformConfig();
  const client = createMailServiceClient({
    url: mail.service.url,
    secret: mail.service.secret,
    timeout: durations.mailTimeout,
  });
  if (!client.isOk) return client;
  const status = await checkStatus(client.value);
  if (!status.isOk) return status;
  const testMail = testMailOf(to);
  const handedOver = await client.value.send(testMail);
  const at = client.value.url;
  if (handedOver.isOk) {
    return ok(
      `The mail service at ${at} accepted the test mail ${testMail.id} to ${to}. ` +
        "Whether it reaches the mailbox shows in the mailbox and in the log of the mail service.",
    );
  }
  const answered = statusOf(handedOver.error.cause);
  if (handedOver.error.code === "mail_refused") {
    return err({
      code: "mail_refused",
      detail:
        `Refused: the mail service at ${at} refused the test mail ${testMail.id} for good` +
        `${answered === undefined ? "" : ` (status ${answered})`}. Its log says why, such as a blocked recipient.`,
    });
  }
  return answerError(at, answered);
}

/** Whether the mail service at the address speaks the contract and takes the signature. */
async function checkStatus(client: IMailServiceClient): Promise<IResult<undefined, IRequestError>> {
  const status = await client.status();
  if (status.isOk) return ok(undefined);
  const at = client.url;
  if (status.error.code === "mail_service_auth_failed") {
    return err({
      code: "mail_service_auth_failed",
      detail:
        `Wrong secret: the mail service at ${at} refused the signature of the platform. ` +
        "The mail service and platform.mail.service.secret must use the same signing secret.",
    });
  }
  if (status.error.code === "mail_service_rejected") return wrongAddress(at, "answers outside the contract");
  return answerError(at, statusOf(status.error.cause));
}

/** The error for an answer that is no hand-over: no answer or a missing contract is a wrong address. */
function answerError(at: string, answered: number | undefined): IResult<never, IRequestError> {
  if (answered === undefined) return wrongAddress(at, "does not answer");
  if (NOT_THERE_STATUSES.some((status) => status === answered))
    return wrongAddress(at, `answers ${answered}`);
  if (answered === 401 || answered === 403) {
    return err({
      code: "mail_service_auth_failed",
      detail: `Wrong secret: the mail service at ${at} refused the signature of the platform (status ${answered}).`,
    });
  }
  return err({
    code: "mail_service_unavailable",
    detail: `Unavailable: the mail service at ${at} cannot accept mails now (status ${answered}). Try again later.`,
  });
}

/** The error for an address where no mail service of the contract answers. */
function wrongAddress(at: string, what: string): IResult<never, IRequestError> {
  return err({
    code: "mail_service_unavailable",
    detail:
      `Wrong address: ${at} ${what}. Check platform.mail.service.url ` +
      "and that the mail service runs and the network lets the platform reach it.",
  });
}

/** The HTTP status the mail service answered, when it answered. */
function statusOf(cause: unknown): number | undefined {
  if (typeof cause !== "object" || cause === null || !("status" in cause)) return undefined;
  return typeof cause.status === "number" ? cause.status : undefined;
}
