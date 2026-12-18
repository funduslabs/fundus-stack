/**
 * @file The webhook receiver of the service tests, an HTTP server of the
 * test's own that runs in a container (policy 06 § 6.3 (9)). It records
 * every POST on `PORT` as one JSON line `{"delivery":…}` on stdout, which
 * the test reads from the container's log, and answers with the status set
 * for its path, else the general one (204), or holds the answer at a held
 * path. Other requests, such as probes of the machine's ports, are answered
 * 404 and not recorded. The test sets the answers on `CONTROL_PORT`:
 * `POST /respond {status}`, `/respond-at {path, status}`, `/hold {path}`,
 * `/answer-held {path, status}` and `/clear`.
 */
import { createServer } from "node:http";

const DEFAULT_STATUS = 204;

let status = DEFAULT_STATUS;
let statusByPath = new Map();
let heldByPath = new Map();

/** The body of a request as text. */
async function bodyOf(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

/** Answers the requests held at a path and stops holding there. */
function answerHeld(path, held) {
  for (const response of heldByPath.get(path) ?? []) response.writeHead(held).end();
  heldByPath.delete(path);
}

createServer(async (request, response) => {
  const body = await bodyOf(request);
  if (request.method !== "POST") return response.writeHead(404).end();
  const path = request.url ?? "/";
  const headers = Object.fromEntries(
    Object.entries(request.headers).map(([name, value]) => [
      name,
      Array.isArray(value) ? value.join(", ") : value,
    ]),
  );
  process.stdout.write(`${JSON.stringify({ delivery: { path, headers, body } })}\n`);
  const held = heldByPath.get(path);
  if (held === undefined) response.writeHead(statusByPath.get(path) ?? status).end();
  else held.push(response);
}).listen(Number(process.env.PORT));

createServer(async (request, response) => {
  const input = JSON.parse((await bodyOf(request)) || "{}");
  if (request.url === "/respond") status = input.status;
  else if (request.url === "/respond-at") statusByPath.set(input.path, input.status);
  else if (request.url === "/hold") heldByPath.set(input.path, heldByPath.get(input.path) ?? []);
  else if (request.url === "/answer-held") answerHeld(input.path, input.status);
  else if (request.url === "/clear") {
    for (const path of heldByPath.keys()) answerHeld(path, DEFAULT_STATUS);
    heldByPath = new Map();
    status = DEFAULT_STATUS;
    statusByPath = new Map();
  } else return response.writeHead(404).end();
  response.writeHead(204).end();
}).listen(Number(process.env.CONTROL_PORT), () => console.error("listening"));
