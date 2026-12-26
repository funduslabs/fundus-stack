import { attempt, createUuidV7, err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { isInternalAddress } from "../../secretSource/services/isInternalAddress.ts";
import { z } from "zod";
import type { IMail } from "../interfaces/IMail.ts";
import type { IMailHandoverError } from "../interfaces/IMailHandoverError.ts";
import type { IMailServiceClient } from "../interfaces/IMailServiceClient.ts";
import type { IMailServiceClientConfig } from "../interfaces/IMailServiceClientConfig.ts";
import type { IMailServiceStatus } from "../interfaces/IMailServiceStatus.ts";
import { mailSchema } from "../schemas/mailSchema.ts";
import { mailServiceStatusSchema } from "../schemas/mailServiceStatusSchema.ts";
import { handoverOf } from "./handoverOf.ts";
import { isSigningSecret } from "./isSigningSecret.ts";
import { mailServiceUrlOf } from "./mailServiceUrlOf.ts";
import { sendMailServiceRequest } from "./sendMailServiceRequest.ts";

const TIMEOUT_MS = 10_000;
const statusDocumentSchema = z.object({ meta: mailServiceStatusSchema });

/**
 * The client of the mail service of an installation (`openapi/mailService.v1.json`),
 * for `service-platform`: the status of the mail service, and the hand-over
 * of one mail. Every request is signed as Standard Webhooks with the secret;
 * a mail carries its own ID as `webhook-id`, so a mail posted again is known
 * to the mail service. It never logs a mail, and no error repeats what the
 * mail service answered. When to try again is the caller's choice.
 *
 * ```ts
 * const mailService = createMailServiceClient({ url: "http://service-mail-smtp:3000/api/mail-smtp/v1", secret });
 * const handedOver = await mailService.value.send(mail);
 * if (!handedOver.isOk && handedOver.error.code === "mail_service_unavailable") retryLater(mail, handedOver.error.retryAfterSeconds);
 * ```
 *
 * @param config - The URL of the mail service, the signing secret, and optionally `fetch`, the timeout and what is internal.
 * @returns The client, or `invalid_config` for an unusable URL or secret.
 */
export function createMailServiceClient(
  config: IMailServiceClientConfig,
): IResult<IMailServiceClient, IError<"invalid_config">> {
  const url = mailServiceUrlOf(config.url, config.isInternalAddress ?? isInternalAddress);
  if (!url.isOk) return url;
  if (!isSigningSecret(config.secret)) {
    return err({
      code: "invalid_config",
      detail: "The signing secret of the mail service must be whsec_ and at least 24 bytes in base64.",
    });
  }
  const request = {
    secret: config.secret,
    fetch: config.fetch ?? fetch,
    timeout: config.timeout ?? TIMEOUT_MS,
  };
  return ok({
    url: url.value,
    status: async () => {
      const response = await sendMailServiceRequest({
        ...request,
        url: `${url.value}/status`,
        id: createUuidV7(),
      });
      if (!response.isOk) return response;
      return statusOf(response.value);
    },
    send: async (mail) => {
      const body = documentOf(mail);
      if (!body.isOk) return body;
      const response = await sendMailServiceRequest({
        ...request,
        url: `${url.value}/mails`,
        id: mail.id,
        body: body.value,
      });
      return response.isOk ? handoverOf(response.value) : response;
    },
  });
}

/** The body of `POST /mails`; a mail outside the contract is refused before anything is sent. */
function documentOf(mail: IMail): IResult<string, IMailHandoverError> {
  const parsed = mailSchema.safeParse(mail);
  if (!parsed.success) {
    return err({
      code: "mail_refused",
      detail: "The mail does not satisfy the contract of the mail service.",
    });
  }
  const { id, ...attributes } = parsed.data;
  return ok(JSON.stringify({ data: { type: "mails", id, attributes } }));
}

/** What `GET /status` answered: `200` with a version 1, the refused signature, or the mail service being unavailable. */
async function statusOf(
  response: Response,
): Promise<
  IResult<
    IMailServiceStatus,
    IError<"mail_service_unavailable" | "mail_service_auth_failed" | "mail_service_rejected">
  >
> {
  const { status } = response;
  if (status !== 200) {
    await attempt(() => response.body?.cancel());
    if (status === 401 || status === 403) {
      return err({
        code: "mail_service_auth_failed",
        detail: "The mail service refused the platform.",
        cause: { status },
      });
    }
    return err({
      code: "mail_service_unavailable",
      detail: "The mail service cannot accept mails now.",
      cause: { status },
    });
  }
  const body = await attempt((): Promise<unknown> => response.json());
  const document = statusDocumentSchema.safeParse(body.isOk ? body.value : undefined);
  if (!document.success) {
    return err({
      code: "mail_service_rejected",
      detail: "The mail service answered outside version 1 of its contract.",
    });
  }
  return ok(document.data.meta);
}
