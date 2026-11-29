import type { IncomingMessage } from "node:http";
import type { SentRequest } from "../support/interfaces/SentRequest.ts";

/**
 * Reads method, path, headers and the whole body of a request a stub
 * received.
 */
export async function readIncomingRequest(request: IncomingMessage): Promise<SentRequest> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  const headers = Object.fromEntries(
    Object.entries(request.headers).map(([name, value]) => [
      name,
      Array.isArray(value) ? value.join(", ") : (value ?? ""),
    ]),
  );
  return {
    method: request.method ?? "GET",
    host: request.headers.host ?? "",
    path: request.url ?? "/",
    headers,
    body: Buffer.concat(chunks).toString("utf8"),
  };
}
