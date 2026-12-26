import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { verifyWebhookSignature } from "../../webhooks/services/verifyWebhookSignature.ts";
import { MAIL_REQUEST_TOLERANCE_SECONDS } from "../constants/MAIL_REQUEST_TOLERANCE_SECONDS.ts";
import type { IVerifyMailServiceRequestArgs } from "../interfaces/IVerifyMailServiceRequestArgs.ts";

/**
 * Checks the Standard Webhooks signature of a request of the platform, as a
 * mail service must before it reads the body: all three headers present,
 * `webhook-timestamp` at most `MAIL_REQUEST_TOLERANCE_SECONDS` away from now,
 * and one `v1` signature of `<id>.<timestamp>.<body>` made with the secret.
 *
 * @param input - The headers and the raw body of the request, and the signing secret.
 * @returns `webhook-id` of the authentic request, or `unauthenticated`, to be answered with `401`.
 */
export function verifyMailServiceRequest(
  input: IVerifyMailServiceRequestArgs,
): IResult<string, IError<"unauthenticated">> {
  const id = input.headers["webhook-id"];
  const timestamp = input.headers["webhook-timestamp"];
  if (id === undefined || timestamp === undefined || input.headers["webhook-signature"] === undefined) {
    return err({ code: "unauthenticated", detail: "The request carries no signature of the platform." });
  }
  if (!(Math.abs(Date.now() / 1000 - Number(timestamp)) <= MAIL_REQUEST_TOLERANCE_SECONDS)) {
    return err({
      code: "unauthenticated",
      detail: "The request is too old, or the clocks of the platform and the mail service differ.",
    });
  }
  if (!verifyWebhookSignature({ ...input, toleranceSeconds: MAIL_REQUEST_TOLERANCE_SECONDS })) {
    return err({ code: "unauthenticated", detail: "The signature of the request is wrong." });
  }
  return ok(id);
}
