import type { IncomingResponseInput } from "../interfaces/IncomingResponseInput.ts";
import type { ReceivedResponse } from "../interfaces/ReceivedResponse.ts";

/** Content types whose body is parsed as JSON: `application/json`, `application/vnd.api+json` and the like. */
const JSON_CONTENT_TYPE = /^application\/([\w.-]+\+)?json\b/i;

/**
 * Turns a `node:http` response into what the steps assert on: status,
 * headers, cookies, text and, for JSON content types, the parsed body.
 */
export function toReceivedResponse(input: IncomingResponseInput): ReceivedResponse {
  const { incoming, body } = input;
  const headers = Object.fromEntries(
    Object.entries(incoming.headers)
      .filter(([name]) => name !== "set-cookie")
      .map(([name, value]) => [name, Array.isArray(value) ? value.join(", ") : (value ?? "")]),
  );
  const isJson = JSON_CONTENT_TYPE.test(headers["content-type"] ?? "") && body.length > 0;
  return {
    status: incoming.statusCode ?? 0,
    headers,
    cookies: incoming.headers["set-cookie"] ?? [],
    text: body,
    ...(isJson ? { json: JSON.parse(body) as unknown } : {}),
  };
}
