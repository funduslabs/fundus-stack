import { readFileSync } from "node:fs";
import { request } from "node:https";
import type { HttpExchange } from "@fundusstack/testing";

/**
 * Sends `GET` over HTTPS to `localhost` on the port, trusting only the
 * authority, with the client certificate when one is given, and returns
 * the exchange as the response steps read it. Rejects when the connection
 * fails, the handshake included.
 */
export function sendTlsRequest(input: {
  readonly port: number;
  readonly path: string;
  readonly authorityFile: string;
  readonly client?: { readonly certificateFile: string; readonly privateKeyFile: string };
}): Promise<HttpExchange> {
  const { client } = input;
  return new Promise((resolve, reject) => {
    const outgoing = request(`https://localhost:${input.port}${input.path}`, {
      ca: readFileSync(input.authorityFile, "utf8"),
      ...(client === undefined
        ? {}
        : {
            cert: readFileSync(client.certificateFile, "utf8"),
            key: readFileSync(client.privateKeyFile, "utf8"),
          }),
      agent: false,
    });
    outgoing.once("error", reject);
    outgoing.once("response", (response) => {
      const chunks: Buffer[] = [];
      response.on("data", (chunk: Buffer) => chunks.push(chunk));
      response.once("end", () => {
        const text = Buffer.concat(chunks).toString("utf8");
        const contentType = response.headers["content-type"] ?? "";
        resolve({
          request: { method: "GET", host: `localhost:${input.port}`, path: input.path, headers: {} },
          response: {
            status: response.statusCode ?? 0,
            headers: Object.fromEntries(
              Object.entries(response.headers).map(([name, value]) => [name, String(value)]),
            ),
            cookies: [],
            text,
            ...(/json/u.test(contentType) ? { json: JSON.parse(text) as unknown } : {}),
          },
        });
      });
    });
    outgoing.end();
  });
}
