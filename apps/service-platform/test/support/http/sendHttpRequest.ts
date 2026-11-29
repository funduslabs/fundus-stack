import { request as httpRequest } from "node:http";
import type { HttpRequestInput } from "../interfaces/HttpRequestInput.ts";
import type { ReceivedResponse } from "../interfaces/ReceivedResponse.ts";
import { toReceivedResponse } from "./toReceivedResponse.ts";

/**
 * Sends one HTTP request to 127.0.0.1 with an explicit `Host` header, so a
 * tenant host such as `acme-1a2b.platform.test` reaches the local service
 * without DNS. `fetch` cannot do this: it ignores `Host`.
 */
export function sendHttpRequest(input: HttpRequestInput): Promise<ReceivedResponse> {
  return new Promise((resolve, reject) => {
    const outgoing = httpRequest(
      {
        host: "127.0.0.1",
        port: input.port,
        method: input.method,
        path: input.path,
        headers: { ...input.headers, host: input.host },
      },
      (incoming) => {
        const chunks: Buffer[] = [];
        incoming.on("data", (chunk: Buffer) => chunks.push(chunk));
        incoming.on("end", () =>
          resolve(toReceivedResponse({ incoming, body: Buffer.concat(chunks).toString("utf8") })),
        );
        incoming.on("error", reject);
      },
    );
    outgoing.on("error", reject);
    if (input.body !== undefined) outgoing.write(input.body);
    outgoing.end();
  });
}
