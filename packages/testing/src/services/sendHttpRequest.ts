import { request as httpRequest } from "node:http";
import type { ISendHttpRequestArgs } from "../interfaces/ISendHttpRequestArgs.ts";
import type { IReceivedResponse } from "../interfaces/IReceivedResponse.ts";
import { toReceivedResponse } from "./toReceivedResponse.ts";

/**
 * Sends one HTTP request to 127.0.0.1 with an explicit `Host` header, so a
 * tenant host such as `acme-1a2b.platform.test` reaches the local service
 * without DNS. `fetch` cannot do this: it ignores `Host`. A body always
 * gets its `Content-Length`, also on `DELETE`, which Node sends without one.
 *
 * @param input - The local port, `Host` header, method, path, headers and optional body of the request.
 * @returns The response's status, headers and body; rejects when the connection fails.
 */
export function sendHttpRequest(input: ISendHttpRequestArgs): Promise<IReceivedResponse> {
  return new Promise((resolve, reject) => {
    const outgoing = httpRequest(
      {
        host: "127.0.0.1",
        port: input.port,
        method: input.method,
        path: input.path,
        headers: {
          ...input.headers,
          host: input.host,
          ...(input.body === undefined ? {} : { "content-length": String(Buffer.byteLength(input.body)) }),
        },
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
