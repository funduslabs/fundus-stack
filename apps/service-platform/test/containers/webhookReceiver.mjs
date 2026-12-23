/**
 * @file The webhook receiver of the service tests, an HTTP server of the
 * test's own that runs in a container (policy 06 § 6.3 (9)), one for every
 * worker of a run: each scenario posts below a path of its own. It records
 * every POST on `PORT` as one JSON line `{"delivery":…}` on stdout, with
 * the status it answers (none while held), which the workers read from the
 * container's log, and answers with the status
 * set for its path, else the one set for the longest prefix of it, else
 * 204, or holds the answer at a held path. Other requests, such as probes
 * of the machine's ports, are answered 404 and not recorded. The test sets
 * the answers on `CONTROL_PORT`: `POST /respond {prefix, status, headers?}`
 * (the headers, such as `Retry-After`, go with every answer below the prefix),
 * `/respond-at {path, status}`, `/hold {path}`, `/answer-held {path, status}`
 * and `/clear {prefix}`.
 */
import { createServer } from "node:http";

const DEFAULT_STATUS = 204;

const statusByPrefix = new Map();
const headersByPrefix = new Map();
const statusByPath = new Map();
const heldByPath = new Map();

/** The status for a path: its own, else the one of the longest prefix set, else the default. */
function statusOf(path) {
  const own = statusByPath.get(path);
  if (own !== undefined) return own;
  const prefix = [...statusByPrefix.keys()]
    .filter((candidate) => path.startsWith(candidate))
    .toSorted((a, b) => b.length - a.length)[0];
  return prefix === undefined ? DEFAULT_STATUS : statusByPrefix.get(prefix);
}

/** The headers set for the longest prefix of a path that has any, else none. */
function headersOf(path) {
  const prefix = [...headersByPrefix.keys()]
    .filter((candidate) => path.startsWith(candidate))
    .toSorted((a, b) => b.length - a.length)[0];
  return prefix === undefined ? {} : headersByPrefix.get(prefix);
}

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
  const held = heldByPath.get(path);
  const status = held === undefined ? statusOf(path) : undefined;
  process.stdout.write(`${JSON.stringify({ delivery: { path, headers, body, status } })}\n`);
  if (held === undefined) response.writeHead(status, headersOf(path)).end();
  else held.push(response);
}).listen(Number(process.env.PORT));

createServer(async (request, response) => {
  const input = JSON.parse((await bodyOf(request)) || "{}");
  if (request.url === "/respond") {
    statusByPrefix.set(input.prefix, input.status);
    if (input.headers === undefined) headersByPrefix.delete(input.prefix);
    else headersByPrefix.set(input.prefix, input.headers);
  } else if (request.url === "/respond-at") statusByPath.set(input.path, input.status);
  else if (request.url === "/hold") heldByPath.set(input.path, heldByPath.get(input.path) ?? []);
  else if (request.url === "/answer-held") answerHeld(input.path, input.status);
  else if (request.url === "/clear") {
    for (const path of [...heldByPath.keys()].filter((held) => held.startsWith(input.prefix)))
      answerHeld(path, DEFAULT_STATUS);
    for (const path of [...statusByPath.keys()].filter((set) => set.startsWith(input.prefix)))
      statusByPath.delete(path);
    statusByPrefix.delete(input.prefix);
    headersByPrefix.delete(input.prefix);
  } else return response.writeHead(404).end();
  response.writeHead(204).end();
}).listen(Number(process.env.CONTROL_PORT), () => console.error("listening"));
