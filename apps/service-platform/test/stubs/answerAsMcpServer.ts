import type { ISentRequest } from "@fundusstack/testing";
import type { ServerResponse } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
import { FORWARD_TIMEOUT_MS } from "../support/service/startGateway.ts";

/** Pause between two events of the answer, shorter than the test's `durations.forwardIdleTimeout`. */
const EVENT_INTERVAL_MS = 400;

/** Progress notifications before the result: together longer than the test's `durations.forwardTimeout`. */
const PROGRESS_EVENTS = Math.ceil(FORWARD_TIMEOUT_MS / EVENT_INTERVAL_MS) + 1;

/**
 * Answers `POST …/mcp` of the stub product like an MCP server over
 * Streamable HTTP: a JSON-RPC request in the body, with `Accept` naming
 * `text/event-stream`, gets an answer of server-sent events in the session
 * of its `Mcp-Session-Id` (echoed back): progress notifications 400 ms
 * apart for longer than the gateway's `forwardTimeout` and then the
 * result with the request's id. Anything else is `400`,
 * so a body or header the gateway lost shows in the status.
 */
export async function answerAsMcpServer(request: ISentRequest, response: ServerResponse): Promise<void> {
  const session = request.headers["mcp-session-id"];
  const call = parseJsonRpcRequest(request.body);
  const accepted = request.headers.accept?.includes("text/event-stream") === true;
  if (request.method !== "POST" || session === undefined || call === undefined || !accepted) {
    response.writeHead(400).end();
    return;
  }
  response.writeHead(200, {
    "content-type": "text/event-stream",
    "cache-control": "no-store",
    "mcp-session-id": session,
  });
  response.flushHeaders();
  for (let progress = 1; progress <= PROGRESS_EVENTS; progress += 1) {
    if (response.destroyed) return;
    const notification = { jsonrpc: "2.0", method: "notifications/progress", params: { progress } };
    response.write(`data: ${JSON.stringify(notification)}\n\n`);
    await sleep(EVENT_INTERVAL_MS);
  }
  if (response.destroyed) return;
  response.end(`data: ${JSON.stringify({ jsonrpc: "2.0", id: call.id, result: { content: [] } })}\n\n`);
}

/** The id of a JSON-RPC request, or `undefined` when the body is none. */
function parseJsonRpcRequest(body: string | undefined): { readonly id: unknown } | undefined {
  try {
    const parsed = JSON.parse(body ?? "") as { jsonrpc?: unknown; id?: unknown; method?: unknown };
    return parsed.jsonrpc === "2.0" && typeof parsed.method === "string" && parsed.id !== undefined
      ? { id: parsed.id }
      : undefined;
  } catch {
    return undefined;
  }
}
