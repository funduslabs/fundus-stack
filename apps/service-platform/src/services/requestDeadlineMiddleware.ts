import type { Middleware } from "nitro/h3";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Cuts off a request that has not arrived completely within
 * `durations.requestBody`: its credential was checked when its headers came,
 * so a client must not choose when the rest takes effect. The answer may take
 * as long as it needs. It holds for HTTP/1.1 and HTTP/2 alike, which the
 * `requestTimeout` of Node does not.
 *
 * @param event - The request event with the Node request.
 * @param next - Hands the request on.
 * @returns What `next` returns.
 */
export const requestDeadlineMiddleware: Middleware = async (event, next) => {
  const request = event.req.runtime?.node?.req;
  if (request === undefined || request.complete) return next();
  const deadline = setTimeout(() => {
    if (!request.complete) request.destroy();
  }, usePlatformConfig().durations.requestBody);
  request.once("close", () => clearTimeout(deadline));
  request.once("end", () => clearTimeout(deadline));
  return next();
};
