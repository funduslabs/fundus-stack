import { toReceivedResponse } from "@funduslabs/testing";
import { request as httpRequest } from "node:http";
import type { ProxiedStream } from "../interfaces/ProxiedStream.ts";
import type { ProxiedStreamRequest } from "../interfaces/ProxiedStreamRequest.ts";
import { countStreamedEvents } from "./countStreamedEvents.ts";

/**
 * Sends a request and reads its streamed answer until the stream ends, the
 * connection breaks off, or `closeAfterEvents` events arrived and the
 * client closes it. Unlike `sendHttpRequest`, a broken-off stream is an
 * answer (`complete: false`), not an error.
 */
export function readProxiedStream(input: ProxiedStreamRequest): Promise<ProxiedStream> {
  return new Promise((resolve, reject) => {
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
          if (limit !== undefined && countStreamedEvents(body) >= limit) outgoing.destroy();
        });
        incoming.on("error", () => {});
        incoming.on("close", () =>
          resolve({ response: toReceivedResponse({ incoming, body }), complete: incoming.complete }),
        );
      },
    );
    outgoing.on("error", (error) => {
      if (outgoing.destroyed && input.closeAfterEvents !== undefined) return;
      reject(error);
    });
    outgoing.end();
  });
}
