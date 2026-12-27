import { toReceivedResponse } from "@fundusstack/testing-sdk/steps";
import { request as httpRequest } from "node:http";
import type { ProxiedStream } from "../interfaces/ProxiedStream.ts";
import type { ProxiedStreamRequest } from "../interfaces/ProxiedStreamRequest.ts";
import { countStreamedEvents } from "./countStreamedEvents.ts";

/**
 * Sends a request, with its body if it has one, and reads its streamed
 * answer until the stream ends, the connection breaks off, or the client
 * closes it (after `closeAfterEvents` events or `closeAfterMs`). Unlike
 * `sendHttpRequest`, a broken-off stream is an answer (`complete: false`),
 * not an error; a connection that fails before any answer without the
 * client closing it is.
 */
export function readProxiedStream(input: ProxiedStreamRequest): Promise<ProxiedStream> {
  return new Promise((resolve, reject) => {
    let closedByClient = false;
    let timer: NodeJS.Timeout | undefined;
    const closeConnection = (): void => {
      closedByClient = true;
      outgoing.destroy();
    };
    const outgoing = httpRequest(
      {
        host: "127.0.0.1",
        port: input.port,
        method: input.request.method,
        path: input.request.path,
        headers: { ...input.request.headers, host: input.request.host },
      },
      (incoming) => {
        let body = "";
        incoming.setEncoding("utf8");
        incoming.on("data", (chunk: string) => {
          body += chunk;
          const limit = input.closeAfterEvents;
          if (limit !== undefined && countStreamedEvents(body) >= limit) closeConnection();
        });
        incoming.on("error", () => {});
        incoming.on("close", () => {
          clearTimeout(timer);
          resolve({ response: toReceivedResponse({ incoming, body }), complete: incoming.complete });
        });
      },
    );
    outgoing.on("error", (error) => {
      clearTimeout(timer);
      if (closedByClient) resolve({ complete: false });
      else reject(error);
    });
    if (input.closeAfterMs !== undefined) timer = setTimeout(closeConnection, input.closeAfterMs);
    outgoing.end(input.request.body);
  });
}
