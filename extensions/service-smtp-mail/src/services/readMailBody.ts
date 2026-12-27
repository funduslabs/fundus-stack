import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { BODY_LIMIT } from "../constants/BODY_LIMIT.ts";

/** The media type of a mail document. */
const MEDIA_TYPE = "application/vnd.api+json";

/** `413` `request_too_large`. */
function tooLarge(): IRequestError {
  return { code: "request_too_large", detail: `The mail document exceeds ${BODY_LIMIT} bytes.` };
}

/**
 * Reads the raw body of `POST /mails` as text, which the signature covers:
 * `415` `unsupported_media_type` unless it is `application/vnd.api+json`, and
 * `413` `request_too_large` beyond `BODY_LIMIT` bytes. Both refuse the mail
 * for good, as the contract says.
 *
 * @param request - The request.
 * @returns The body, or the answer of the contract.
 */
export async function readMailBody(request: Request): Promise<IResult<string, IRequestError>> {
  const mediaType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (mediaType !== MEDIA_TYPE) {
    return err({
      code: "unsupported_media_type",
      detail: `The mail document must be ${MEDIA_TYPE}.`,
      source: { header: "Content-Type" },
    });
  }
  if (Number(request.headers.get("content-length") ?? 0) > BODY_LIMIT) return err(tooLarge());
  const read = await attempt(() => request.arrayBuffer());
  if (!read.isOk) return err({ code: "invalid_request", detail: "The request body cannot be read." });
  if (read.value.byteLength > BODY_LIMIT) return err(tooLarge());
  return ok(new TextDecoder().decode(read.value));
}
