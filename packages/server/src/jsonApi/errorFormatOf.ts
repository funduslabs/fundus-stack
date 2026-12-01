import type { ErrorFormat } from "./interfaces/ErrorFormat.ts";
import type { ErrorFormatInput } from "./interfaces/ErrorFormatInput.ts";
import { jsonApiMediaType } from "./jsonApiMediaType.ts";

/**
 * Reads from the documented error responses of an operation how its errors
 * look: OAuth errors where the document uses the OAuth error schema,
 * otherwise a JSON:API error document in the documented media type (e.g.
 * `application/json`), or an HTML page where the document says
 * `text/html`. Without an operation (unknown route) it is JSON:API.
 */
export function errorFormatOf(input: ErrorFormatInput): ErrorFormat {
  const errorResponses = Object.entries(input.operation?.responses ?? {})
    .filter(([status]) => Number(status) >= 400)
    .map(([, response]) => response);
  const isOAuth = errorResponses.some(
    (response) => input.oauthErrors !== undefined && response.schema === input.oauthErrors.schema,
  );
  const contentType =
    errorResponses.find((response) => response.contentType)?.contentType ?? jsonApiMediaType;
  if (contentType === "text/html") return { kind: "html", contentType: "text/html; charset=utf-8" };
  return { kind: isOAuth ? "oauth" : "jsonApi", contentType };
}
