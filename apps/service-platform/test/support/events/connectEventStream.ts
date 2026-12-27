import { toReceivedResponse } from "@fundusstack/testing-sdk/steps";
import { request as httpRequest } from "node:http";
import type { EventStream } from "../interfaces/EventStream.ts";
import type { EventStreamRequest } from "../interfaces/EventStreamRequest.ts";

/** The first comment of an open stream, sent once the service listens. */
const CONNECTED = ": connected\n\n";

/**
 * Opens a server-sent event stream and resolves once the service listens
 * (its `: connected` comment arrived), so events published afterwards
 * reach it. A refused stream (`401`, `429`) resolves with its whole answer.
 * Received `data:` lines are parsed into events.
 */
export function connectEventStream(input: EventStreamRequest): Promise<EventStream> {
  return new Promise((resolve, reject) => {
    const events: Record<string, unknown>[] = [];
    let ended = false;
    const outgoing = httpRequest(
      {
        host: "127.0.0.1",
        port: input.port,
        method: input.request.method,
        path: input.request.path,
        headers: { ...input.request.headers, host: input.request.host },
      },
      (incoming) => {
        let buffer = "";
        let connected = false;
        incoming.setEncoding("utf8");
        incoming.on("data", (chunk: string) => {
          buffer += chunk;
          if (incoming.statusCode !== 200) return;
          if (!connected && buffer.includes(CONNECTED)) {
            connected = true;
            resolve({
              response: toReceivedResponse({ incoming, body: "" }),
              events: () => events,
              ended: () => ended,
              close: () => outgoing.destroy(),
            });
          }
          const blocks = buffer.split("\n\n");
          buffer = blocks.pop() ?? "";
          for (const block of blocks) {
            const data = block
              .split("\n")
              .filter((line) => line.startsWith("data: "))
              .map((line) => line.slice("data: ".length))
              .join("\n");
            if (data !== "") events.push(JSON.parse(data) as Record<string, unknown>);
          }
        });
        incoming.on("end", () => {
          ended = true;
          if (incoming.statusCode === 200) return;
          resolve({
            response: toReceivedResponse({ incoming, body: buffer }),
            events: () => events,
            ended: () => ended,
            close: () => outgoing.destroy(),
          });
        });
        incoming.on("close", () => {
          ended = true;
        });
        incoming.on("error", () => {});
      },
    );
    outgoing.on("error", (error) => {
      if (events.length === 0) reject(error);
    });
    outgoing.end();
  });
}
