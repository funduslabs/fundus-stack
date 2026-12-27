import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { H3Event } from "h3";
import { DEFAULT_MAX_BODY_BYTES } from "../constants/DEFAULT_MAX_BODY_BYTES.ts";
import type { IReadRequestTextArgs } from "../interfaces/IReadRequestTextArgs.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import { findRequestState } from "./findRequestState.ts";
import { skipRest } from "./skipRest.ts";

/** `413` `request_too_large`; the connection closes when a rest of the body was not read. */
function tooLarge(maxBytes: number, hasEnded: boolean): IRequestError {
  return {
    code: "request_too_large",
    detail: `The request body may have at most ${maxBytes} bytes.`,
    ...(hasEnded ? {} : { headers: { connection: "close" } }),
  };
}

/** The text of a body, or `undefined` as soon as it exceeds the limit. */
async function textWithin(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  maxBytes: number,
): Promise<string | undefined> {
  const decoder = new TextDecoder();
  let text = "";
  for (let size = 0; ;) {
    // One chunk after the other: the reader has one end.
    // oxlint-disable-next-line no-await-in-loop
    const chunk = await reader.read();
    if (chunk.done) return text + decoder.decode();
    size += chunk.value.byteLength;
    if (size > maxBytes) return undefined;
    text += decoder.decode(chunk.value, { stream: true });
  }
}

/** Whether the declared length alone exceeds the limit. A smaller or missing one proves nothing. */
function declaresMore(request: Request, maxBytes: number): boolean {
  return Number(request.headers.get("content-length") ?? 0) > maxBytes;
}

/**
 * Reads the request body as text, at most the `maxBodyBytes` of the
 * operation (`describeOperation`), or 1 MiB when it names none. The bytes
 * are counted as they arrive, whatever `Content-Length` says, so a larger
 * body is never held in full. Every reader of a whole body uses this one.
 *
 * @param event - The event of the request.
 * @param input - Whether the body stays readable for whoever comes next.
 * @returns The text, empty without a body, or `request_too_large` (`413`).
 */
export async function readRequestText(
  event: H3Event,
  input: IReadRequestTextArgs = {},
): Promise<IResult<string, IRequestError>> {
  const maxBytes = findRequestState(event)?.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES;
  // Node.js discards a body that nobody began to read.
  if (declaresMore(event.req, maxBytes)) return err(tooLarge(maxBytes, true));
  const { body } = input.shouldKeepBody === true ? event.req.clone() : event.req;
  if (body === null) return ok("");
  const reader = body.getReader();
  const text = await textWithin(reader, maxBytes);
  if (text !== undefined) return ok(text);
  // The original would keep what is skipped of its copy; its end is not awaited, it comes with that of the copy.
  if (input.shouldKeepBody === true) void attempt(async () => event.req.body?.cancel());
  return err(tooLarge(maxBytes, await skipRest(reader)));
}
