import type { IncomingMessage } from "node:http";

/**
 * Reads the whole body of a request as text.
 *
 * @param request - The incoming request, read to its end.
 * @returns The body decoded as UTF-8; empty for a request without one.
 */
export async function readBody(request: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString("utf8");
}
