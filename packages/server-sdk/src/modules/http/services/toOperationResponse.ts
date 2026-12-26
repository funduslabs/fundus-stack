import { computeEtag } from "./computeEtag.ts";
import { JSON_API_MEDIA_TYPE } from "../constants/JSON_API_MEDIA_TYPE.ts";
import type { IToOperationResponseArgs } from "../interfaces/IToOperationResponseArgs.ts";

/**
 * Writes a handler result as the response: the documented media type
 * (JSON:API when undocumented), the handler's headers and cookies, and a
 * strong `ETag` computed from `data` when the documented response has an
 * `ETag` header and the handler set none. A streamed result (server-sent
 * events) is passed on unbuffered and uncached.
 *
 * @param input - The handler result and the documented responses of the operation.
 * @returns The response to send.
 */
export function toOperationResponse(input: IToOperationResponseArgs): Response {
  const { result, definition } = input;
  const headers = new Headers(result.headers);
  for (const cookie of result.cookies ?? []) headers.append("set-cookie", cookie);
  if (result.stream !== undefined) {
    headers.set("content-type", definition?.contentType ?? "application/octet-stream");
    headers.set("cache-control", "no-store");
    headers.set("x-accel-buffering", "no");
    return new Response(result.stream, { status: result.status, headers });
  }
  if (result.document === undefined) return new Response(null, { status: result.status, headers });
  setDocumentHeaders(headers, input);
  return new Response(JSON.stringify(result.document), { status: result.status, headers });
}

/** Adds the media type and, when the response documents one, the `ETag` of a document response. */
function setDocumentHeaders(headers: Headers, { result, definition }: IToOperationResponseArgs): void {
  headers.set("content-type", definition?.contentType ?? JSON_API_MEDIA_TYPE);
  if (definition?.headers?.includes("ETag") === true && !headers.has("etag")) {
    headers.set("etag", computeEtag(dataOf(result.document)));
  }
}

/** The primary data of a document, which the `ETag` describes. */
function dataOf(document: unknown): unknown {
  return document !== null && typeof document === "object" && "data" in document ? document.data : document;
}
