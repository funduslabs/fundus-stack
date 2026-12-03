import type { IncomingMessage } from "node:http";
import { FundusError } from "@funduslabs/core";

/**
 * Throws `415` `unsupported_media_type` (`source.header` `Content-Type`)
 * unless a request body is sent as `application/json`, as the platform's
 * `readValidatedRequestBody` does; an empty body is checked by its parser.
 */
export function assertJsonContentType(request: IncomingMessage, text: string): void {
  if (text === "") return;
  const essence = (request.headers["content-type"] ?? "").split(";")[0]?.trim().toLowerCase();
  if (essence === "application/json") return;
  throw new FundusError("unsupported_media_type", "The request body must be application/json.", {
    status: 415,
    details: { source: { header: "Content-Type" } },
  });
}
