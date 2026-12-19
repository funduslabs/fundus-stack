/**
 * @file The MCP server of the service tests (policy 06 § 6.3 (8)): a real
 * MCP server, built with the MCP SDK, that the stub product forwards its
 * `…/mcp` requests to. `startMcpServer` bundles it with its dependencies
 * into one directory and runs it in a Node.js container. It serves
 * Streamable HTTP with sessions on `PORT`, path `/mcp`, without TLS (only
 * the stub product calls it). Its one tool, `search`, answers after
 * progress notifications 400 ms apart for longer than the gateway's
 * `forwardTimeout` (`FORWARD_TIMEOUT_MS`), so the answer only arrives
 * through a gateway that keeps the stream open.
 */
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
import { NodeStreamableHTTPServerTransport } from "@modelcontextprotocol/node";
import { isInitializeRequest, McpServer } from "@modelcontextprotocol/server";

/** Pause between two progress notifications, shorter than the test's `durations.forwardIdleTimeout`. */
const PROGRESS_INTERVAL_MS = 400;

/** Progress notifications before the result: together longer than the test's `durations.forwardTimeout`. */
const PROGRESS_NOTIFICATIONS = Math.ceil(Number(process.env.FORWARD_TIMEOUT_MS) / PROGRESS_INTERVAL_MS) + 1;

/** The transport of every open session, by its `Mcp-Session-Id`. */
const transports = new Map<string, NodeStreamableHTTPServerTransport>();

/** A server with the tool `search`, for one session. */
function createMcpServer(): McpServer {
  const server = new McpServer({ name: "notes-test", version: "1.0.0" });
  server.registerTool("search", { description: "Searches the notes, slowly." }, async (context) => {
    const progressToken = context.mcpReq._meta?.progressToken;
    for (let progress = 1; progress <= PROGRESS_NOTIFICATIONS; progress += 1) {
      if (progressToken !== undefined)
        await context.mcpReq.notify({
          method: "notifications/progress",
          params: { progressToken, progress },
        });
      await sleep(PROGRESS_INTERVAL_MS);
    }
    return { content: [{ type: "text", text: "No notes found." }] };
  });
  return server;
}

createServer(async (request, response) => {
  const session = request.headers["mcp-session-id"];
  const known = typeof session === "string" ? transports.get(session) : undefined;
  if (known !== undefined) {
    await known.handleRequest(request, response);
    return;
  }
  if (session !== undefined || request.method !== "POST") {
    response.writeHead(session === undefined ? 400 : 404).end();
    return;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  const body: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8") || "null");
  if (!isInitializeRequest(body)) {
    response.writeHead(400).end();
    return;
  }
  const transport = new NodeStreamableHTTPServerTransport({
    sessionIdGenerator: randomUUID,
    onsessioninitialized: (id) => {
      transports.set(id, transport);
    },
  });
  transport.onclose = () => {
    if (transport.sessionId !== undefined) transports.delete(transport.sessionId);
  };
  await createMcpServer().connect(transport);
  await transport.handleRequest(request, response, body);
}).listen(Number(process.env.PORT), () => console.error("listening"));
