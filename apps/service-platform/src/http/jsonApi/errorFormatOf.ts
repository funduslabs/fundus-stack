import type { OperationDefinition } from "../../generated/interfaces/OperationDefinition.ts";
import { oAuthErrorSchema } from "../../generated/schemas/oAuthErrorSchema.ts";
import type { ErrorFormat } from "./interfaces/ErrorFormat.ts";
import { jsonApiMediaType } from "./jsonApiMediaType.ts";

/**
 * Reads from the documented error responses of an operation how its errors
 * look: OAuth errors where the document uses `OAuthError`, otherwise a
 * JSON:API error document in the documented media type (`application/json`
 * for `/authz/*`), or an HTML page where the document says `text/html`.
 * Without an operation (unknown route) it is JSON:API.
 */
export function errorFormatOf(operation: OperationDefinition | undefined): ErrorFormat {
  const errorResponses = Object.entries(operation?.responses ?? {})
    .filter(([status]) => Number(status) >= 400)
    .map(([, response]) => response);
  const isOAuth = errorResponses.some((response) => response.schema === oAuthErrorSchema);
  const contentType =
    errorResponses.find((response) => response.contentType)?.contentType ?? jsonApiMediaType;
  if (contentType === "text/html") return { kind: "html", contentType: "text/html; charset=utf-8" };
  return { kind: isOAuth ? "oauth" : "jsonApi", contentType };
}
