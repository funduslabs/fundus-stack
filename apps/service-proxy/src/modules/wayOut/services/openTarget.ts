import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import http, { type ClientRequest, type IncomingMessage } from "node:http";
import https from "node:https";
import { OUTSIDE_CONNECT_OPTIONS } from "../../../forwarding/OUTSIDE_CONNECT_OPTIONS.ts";
import { wayOutError } from "../errors/wayOutError.ts";
import type { IOpenTargetArgs } from "../interfaces/IOpenTargetArgs.ts";
import { keepReadingAfterFailedWrite } from "../../../services/keepReadingAfterFailedWrite.ts";
import { nodeStreamOf } from "../../../services/nodeStreamOf.ts";

/**
 * Connects to the target and sends the request, streamed, and resolves as
 * soon as status and headers of the answer are there. `node:http` follows no
 * redirect, and every name is resolved by the guard's lookup, so the address
 * checked is the address dialled.
 *
 * @param args - The call.
 * @returns The answer, or `outbound_address_forbidden`, `gateway_timeout`
 *   when the call stands still too long, `client_closed_request` or
 *   `bad_gateway`.
 */
export async function openTarget(args: IOpenTargetArgs): Promise<IResult<IncomingMessage, IRequestError>> {
  const stalled = new AbortController();
  const timer = setTimeout(() => stalled.abort(), args.timeoutMs);
  // An upload that still moves is not stalled.
  const opened = await attempt(() => send(args, stalled.signal, () => timer.refresh()));
  clearTimeout(timer);
  if (opened.isOk) return ok(opened.value);
  if (args.signal.aborted) {
    return err(wayOutError({ code: "client_closed_request", detail: "The client closed the request." }));
  }
  if (stalled.signal.aborted) {
    return err(wayOutError({ code: "gateway_timeout", detail: `${args.url.host} did not answer in time.` }));
  }
  const isRefused = codeOf(opened.error) === "outbound_address_forbidden";
  return err(
    wayOutError({
      code: isRefused ? "outbound_address_forbidden" : "bad_gateway",
      detail: isRefused
        ? `The address of ${args.url.hostname} must not be reached.`
        : `${args.url.host} cannot be reached.`,
      cause: opened.error,
    }),
  );
}

/** Sends the request and resolves with the answer. */
function send(args: IOpenTargetArgs, stalled: AbortSignal, onProgress: () => void): Promise<IncomingMessage> {
  return new Promise((resolve, reject) => {
    const request: ClientRequest = (args.url.protocol === "https:" ? https : http).request(args.url, {
      method: args.method,
      headers: args.headers,
      lookup: args.lookup,
      ...OUTSIDE_CONNECT_OPTIONS,
      agent: args.agent ?? false,
      // Without an agent, a call without a client certificate, the registered authority still holds.
      ...(args.agent === undefined && args.authority !== undefined ? { ca: args.authority } : {}),
      signal: AbortSignal.any([args.signal, stalled]),
    });
    // No connection is used twice, so every call is resolved and checked.
    request.shouldKeepAlive = false;
    keepReadingAfterFailedWrite(request);
    request.once("response", resolve);
    // Stays for errors after the answer began, which the answer's own stream reports.
    request.on("error", reject);
    if (args.body === null) request.end();
    else {
      const source = nodeStreamOf(args.body);
      source.on("data", onProgress);
      source.once("error", (error) => request.destroy(error));
      source.pipe(request);
    }
  });
}

/** The `code` of an error of Node.js. */
function codeOf(error: unknown): unknown {
  return typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
}
