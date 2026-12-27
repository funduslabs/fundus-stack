import { readFileSync } from "node:fs";
import { request } from "node:https";
import {
  toReceivedResponse,
  type ISendHttpRequestArgs,
  type IReceivedResponse,
} from "@fundusstack/testing-sdk/steps";
import type { ServiceTls } from "../interfaces/ServiceTls.ts";

/**
 * Sends one request like `sendHttpRequest`, but over HTTPS to 127.0.0.1
 * with an explicit `Host` header: the server's certificate is checked for
 * `localhost` against the authority alone, and the client certificate is
 * presented when there is one.
 */
export function sendHttpsRequest(
  input: ISendHttpRequestArgs & { readonly tls: ServiceTls },
): Promise<IReceivedResponse> {
  const { client } = input.tls;
  return new Promise((resolve, reject) => {
    const outgoing = request(
      {
        host: "127.0.0.1",
        servername: "localhost",
        port: input.port,
        method: input.method,
        path: input.path,
        ca: readFileSync(input.tls.authorityFile, "utf8"),
        ...(client === undefined
          ? {}
          : {
              cert: readFileSync(client.certificateFile, "utf8"),
              key: readFileSync(client.privateKeyFile, "utf8"),
            }),
        agent: false,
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
