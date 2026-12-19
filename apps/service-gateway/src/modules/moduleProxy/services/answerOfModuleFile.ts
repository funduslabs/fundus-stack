import { err, type IResult, ok } from "@fundusstack/core";
import { limitIdleTime, type IRequestError } from "@fundusstack/server";
import type { IAnswerOfModuleFileArgs } from "../interfaces/IAnswerOfModuleFileArgs.ts";
import { CACHE_CONTROL } from "../constants/CACHE_CONTROL.ts";
import { MODULE_FILE_CACHE } from "../constants/MODULE_FILE_CACHE.ts";
import { MODULE_FILE_HEADERS } from "../constants/MODULE_FILE_HEADERS.ts";
import { keepWhileStreaming } from "./keepWhileStreaming.ts";
import { webStreamOf } from "../../../services/webStreamOf.ts";

/** Response headers of the module's server passed on: what lets the browser revalidate. */
const PASSED_HEADERS = ["etag", "last-modified"] as const;

/**
 * The answer of the module's server as the answer to the browser: `200` and
 * `304` with the media type of the extension, never the server's, and the
 * server's `ETag` and `Last-Modified`; its `404` is `404`, every other status
 * `502`, a redirect included. A file with a content hash in its name is kept
 * in the cache while it streams to the browser, once it arrived whole.
 *
 * @param args - The answer of the server, the file and the cache.
 * @returns The answer, or `not_found` or `bad_gateway`.
 */
export function answerOfModuleFile(args: IAnswerOfModuleFileArgs): IResult<Response, IRequestError> {
  const { upstream } = args;
  const status = upstream.statusCode ?? 502;
  if (status !== 200 && status !== 304) return refusalOf(args, status);
  const headers = headersOf(args);
  if (args.method === "HEAD" || status === 304) {
    upstream.destroy();
    return ok(new Response(null, { status, headers }));
  }
  const body = limitIdleTime(webStreamOf(upstream), { idleTimeoutMs: args.idleTimeoutMs });
  return ok(new Response(args.cache === undefined ? body : kept(args, body), { status, headers }));
}

/** The error for any status of the module's server but `200` and `304`, whose answer is closed. */
function refusalOf(args: IAnswerOfModuleFileArgs, status: number): IResult<Response, IRequestError> {
  args.upstream.destroy();
  if (status === 404) return err({ code: "not_found", detail: "No such module file." });
  return err({ code: "bad_gateway", detail: `${args.key.slug} answered ${status}.` });
}

/** The headers of the answer: those of every module file, the media type, the caching and the server's validators. */
function headersOf(args: IAnswerOfModuleFileArgs): Headers {
  const headers = new Headers({
    ...MODULE_FILE_HEADERS,
    "content-type": args.contentType,
    "cache-control": args.cache === undefined ? CACHE_CONTROL.revalidated : CACHE_CONTROL.hashed,
  });
  for (const name of PASSED_HEADERS) {
    const value = args.upstream.headers[name];
    if (typeof value === "string") headers.set(name, value);
  }
  return headers;
}

/** The body, kept in the cache once it arrived whole. */
function kept(args: IAnswerOfModuleFileArgs, body: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const { cache, key, upstream } = args;
  const length = Number(upstream.headers["content-length"]);
  const etag = upstream.headers.etag;
  return keepWhileStreaming(body, {
    maxBytes: MODULE_FILE_CACHE.maxBytes,
    expectedBytes: Number.isSafeInteger(length) ? length : undefined,
    onComplete: async (bytes) => cache?.write(key, { body: bytes, ...(etag === undefined ? {} : { etag }) }),
  });
}
