import type { IncomingRequest } from "./IncomingRequest.ts";
import type { ServerResponse } from "node:http";

/** Request headers the MCP server reads. */
const FORWARDED_REQUEST_HEADERS = ["accept", "content-type", "mcp-session-id", "mcp-protocol-version"];

/** Response headers the client of the MCP server reads. */
const FORWARDED_RESPONSE_HEADERS = ["content-type", "cache-control", "mcp-session-id"];

/**
 * Answers `…/mcp` of the stub product with the answer of the run's MCP
 * server (`MCP_SERVER_URL`, `test/containers/mcpServer/server.ts`) to the
 * same request, streamed as it arrives, so the platform JWT of the request
 * is still recorded and checked here. A client that goes away cancels the
 * request to the MCP server.
 */
export async function forwardToMcpServer(request: IncomingRequest, response: ServerResponse): Promise<void> {
  const aborted = new AbortController();
  response.once("close", () => aborted.abort());
  const headers = Object.fromEntries(
    FORWARDED_REQUEST_HEADERS.flatMap((name) =>
      request.headers[name] === undefined ? [] : [[name, request.headers[name]]],
    ),
  );
  try {
    const answer = await fetch(String(process.env.MCP_SERVER_URL), {
      method: request.method,
      headers,
      ...(request.method === "GET" || request.method === "DELETE" ? {} : { body: request.body }),
      signal: aborted.signal,
    });
    response.writeHead(
      answer.status,
      Object.fromEntries(
        FORWARDED_RESPONSE_HEADERS.flatMap((name) => {
          const value = answer.headers.get(name);
          return value === null ? [] : [[name, value]];
        }),
      ),
    );
    response.flushHeaders();
    if (answer.body !== null) for await (const chunk of answer.body) response.write(chunk);
    response.end();
  } catch {
    if (!response.headersSent) response.writeHead(502);
    response.end();
  }
}
