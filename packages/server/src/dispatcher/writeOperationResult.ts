import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";
import { computeEtag } from "../jsonApi/computeEtag.ts";
import { jsonApiMediaType } from "../jsonApi/jsonApiMediaType.ts";
import type { OperationResult } from "./interfaces/OperationResult.ts";
import { validateResponse } from "./validateResponse.ts";

/**
 * Writes a handler result as the response: the documented media type, the
 * handler's headers, and a strong `ETag` computed from `data` when the
 * documented response has an `ETag` header and the handler set none. A
 * streamed result (server-sent events) is passed on unbuffered and
 * uncached.
 */
export function writeOperationResult(context: ServerRequestContext, result: OperationResult): Response {
  if (context.server.validateResponses) validateResponse(context, result);
  const definition = context.operation?.responses[String(result.status)];
  const headers = new Headers(result.headers);
  for (const cookie of result.cookies ?? []) headers.append("set-cookie", cookie);
  if (result.stream !== undefined) {
    headers.set("content-type", definition?.contentType ?? "application/octet-stream");
    headers.set("cache-control", "no-store");
    headers.set("x-accel-buffering", "no");
    return new Response(result.stream, { status: result.status, headers });
  }
  if (result.document === undefined) return new Response(null, { status: result.status, headers });
  headers.set("content-type", definition?.contentType ?? jsonApiMediaType);
  if (definition?.headers.includes("ETag") && !headers.has("etag")) {
    headers.set("etag", computeEtag(dataOf(result.document)));
  }
  return new Response(JSON.stringify(result.document), { status: result.status, headers });
}

/** The primary data of a document, which the `ETag` describes. */
function dataOf(document: unknown): unknown {
  return document !== null && typeof document === "object" && "data" in document ? document.data : document;
}
