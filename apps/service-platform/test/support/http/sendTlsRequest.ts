import { readFileSync } from "node:fs";
import { request } from "node:https";
import type { IHttpExchange } from "@fundusstack/testing-sdk/steps";

/**
 * Sends a request (`GET` unless another method is given) over HTTPS to
 * `localhost` on the port, trusting only the authority, with the client
 * certificate when one is given, and returns the exchange as the response
 * steps read it. With `holdBack` the request arrives completely only once that
 * settles. Rejects when the connection fails, the handshake included.
 */
export function sendTlsRequest(input: {
  readonly port: number;
  readonly path: string;
  readonly method?: string;
  readonly headers?: Readonly<Record<string, string>>;
  readonly body?: string;
  readonly authorityFile: string;
  readonly client?: { readonly certificateFile: string; readonly privateKeyFile: string };
  /** Holds back the last byte of the body until it settles. */
  readonly holdBack?: Promise<void>;
}): Promise<IHttpExchange> {
  const { client } = input;
  return new Promise((resolve, reject) => {
    const method = input.method ?? "GET";
    const headers = { ...input.headers };
    const outgoing = request(`https://localhost:${input.port}${input.path}`, {
      method,
      headers,
      // The certificate names `localhost`, whatever `Host` the request sends.
      servername: "localhost",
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
          request: {
            method,
            host: headers.host ?? `localhost:${input.port}`,
            path: input.path,
            headers,
            ...(input.body === undefined ? {} : { body: input.body }),
          },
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
    const { body, holdBack } = input;
    if (body === undefined || holdBack === undefined) {
      outgoing.end(body);
      return;
    }
    const bytes = Buffer.from(body, "utf8");
    outgoing.setHeader("content-length", bytes.length);
    outgoing.write(bytes.subarray(0, -1));
    void holdBack.then(() => outgoing.end(bytes.subarray(-1)));
  });
}
