import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IMailHandoverError } from "../interfaces/IMailHandoverError.ts";
import { retryAfterOf } from "./retryAfterOf.ts";

/** The statuses that refuse a mail for good. */
const REFUSING_STATUSES = [400, 413, 415, 422] as const;

/**
 * What an answer of `POST /mails` means, as the contract defines it: `2xx`
 * hands the mail over; `400`, `413`, `415` and `422` refuse it for good; any
 * other status means try again later, not before `Retry-After`. Only the
 * status and `Retry-After` are read: the body is dropped unread.
 *
 * @param response - The answer of the mail service; its body is cancelled.
 * @returns Success when handed over; else `mail_refused`, or `mail_service_unavailable` with the seconds of `Retry-After`.
 */
export async function handoverOf(response: Response): Promise<IResult<undefined, IMailHandoverError>> {
  await attempt(() => response.body?.cancel());
  const { status } = response;
  if (status >= 200 && status < 300) return ok(undefined);
  if (REFUSING_STATUSES.some((refusing) => refusing === status)) {
    return err({
      code: "mail_refused",
      detail: "The mail service refused the mail for good.",
      cause: { status },
    });
  }
  const retryAfterSeconds = retryAfterOf(response);
  return err({
    code: "mail_service_unavailable",
    detail:
      status === 401 || status === 403
        ? "The mail service refused the signature of the platform."
        : "The mail service could not take the mail now.",
    cause: { status },
    ...(retryAfterSeconds === undefined ? {} : { retryAfterSeconds }),
  });
}
