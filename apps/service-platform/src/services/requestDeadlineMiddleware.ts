import { constants, type ServerHttp2Stream } from "node:http2";
import { toHttpError } from "@fundusstack/server-sdk/http";
import type { HTTPError, Middleware } from "nitro/h3";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Cuts off a request that has not arrived completely within
 * `durations.requestBody`: its credential was checked when its headers came,
 * so a client must not choose when the rest takes effect. It is answered
 * `408` `request_timeout`, an error of the client, and its connection (over
 * HTTP/2 its stream) ends; nothing that arrives later is read. The answer to a
 * request that arrived may take as long as it needs. It holds for HTTP/1.1 and
 * HTTP/2 alike, which the `requestTimeout` of Node does not.
 *
 * @param event - The request event with the Node request.
 * @param next - Hands the request on.
 * @returns What `next` returns, or the `408`.
 */
export const requestDeadlineMiddleware: Middleware = (event, next) => {
  const { req: request, res: response } = event.req.runtime?.node ?? {};
  if (request === undefined || response === undefined) return next();
  const stream = "stream" in response ? response.stream : undefined;
  const hasArrived = (): boolean => (stream === undefined ? request.complete : hasStreamArrived(stream));
  if (hasArrived()) return next();
  // `destroy` of a request over HTTP/2 leaves its stream open, and its response finishes only with the stream.
  const cutOff = (): unknown => (stream ?? request).destroy();
  const late = new Promise<HTTPError>((resolve) => {
    const deadline = setTimeout(() => {
      if (hasArrived()) return;
      if (response.headersSent) {
        cutOff();
        return;
      }
      (stream ?? response).once("finish", cutOff);
      resolve(
        toHttpError({ code: "request_timeout", detail: "The request did not arrive completely in time." }),
      );
    }, usePlatformConfig().durations.requestBody);
    request.once("close", () => clearTimeout(deadline));
    request.once("end", () => clearTimeout(deadline));
  });
  return Promise.race([next(), late]);
};

/** Whether the client has ended its side of the stream, also when nobody has read the body: an event stream never does. */
function hasStreamArrived(stream: ServerHttp2Stream): boolean {
  return stream.closed || stream.state.state === constants.NGHTTP2_STREAM_STATE_HALF_CLOSED_REMOTE;
}
