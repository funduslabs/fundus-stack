/**
 * @file The webhook receiver of the service tests, an HTTP server of the
 * test's own that runs in a container (policy 06 § 6.3 (9)), one for every
 * worker of a run: each scenario posts below a path of its own. It records
 * every POST on `PORT` as one JSON line `{"delivery":…}` on stdout, with
 * the status it answers (none while held) and the time before it answers, as
 * the log reaches a busy worker late, and answers with the status
 * set for its path, else the one set for the longest prefix of it, else
 * 204, or holds the answer at a held path. A `GET` of the status of a
 * stand-in mail service (`…/mail-service/status`) is answered with the
 * status set for exactly that path, else `200` with version 1.0.0 of the
 * contract, and not recorded. Other requests, such as probes of the
 * machine's ports, are answered 404 and not recorded. The test sets
 * the answers on `CONTROL_PORT`: `POST /respond {prefix, status, headers?}`
 * (the headers, such as `Retry-After`, go with every answer below the prefix),
 * `/respond-at {path, status}`, `/hold {path}`, `/answer-held {path, status}`
 * and `/clear {prefix}`. The status 0 closes the connection unanswered and
 * records nothing, as a mail service that cannot be reached.
 *
 * Every platform of a run shares one queue of mails, so the shared replicas
 * also claim the mails a scenario's own replica writes for its own stand-in
 * mail service, and post them to the shared stand-in (`SHARED_MAILS_PATH`).
 * Such a post, to an address of a scenario (`<alias>.<scenarioId>@mail.test`)
 * whose stand-in mail service has an answer set, counts as a post to that
 * stand-in, so the scenario sees every attempt, whichever replica made it.
 */
import { createServer } from "node:http";

const DEFAULT_STATUS = 204;
/** Where the shared replicas of the run post their mails. */
const SHARED_MAILS_PATH = "/mail-service/mails";
/** The end of the path of `GET /status` of a stand-in mail service. */
const MAIL_SERVICE_STATUS_PATH = "/mail-service/status";
/** The answer of `GET /status` of a stand-in mail service that is ready. */
const MAIL_SERVICE_STATUS = JSON.stringify({ meta: { status: "ok", contractVersion: "1.0.0" } });
/** The scenario of an address of the tests. */
const SCENARIO_ADDRESS = /\.([0-9a-f]+)@mail\.test$/u;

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

/** True when an answer is set for the prefix or below it. */
function hasAnswerBelow(prefix) {
  return [...statusByPrefix.keys(), ...statusByPath.keys(), ...heldByPath.keys()].some((set) =>
    set.startsWith(prefix),
  );
}

/** The path a post counts for: a shared mail to a scenario with a stand-in of its own goes to that stand-in. */
function pathFor(path, body) {
  if (path !== SHARED_MAILS_PATH) return path;
  let address;
  try {
    address = JSON.parse(body)?.data?.attributes?.recipient?.address;
  } catch {
    return path;
  }
  const scenarioId = typeof address === "string" ? SCENARIO_ADDRESS.exec(address)?.[1] : undefined;
  if (scenarioId === undefined) return path;
  const standIn = `/scenarios/${scenarioId}/mail-service`;
  return hasAnswerBelow(standIn) ? `${standIn}/mails` : path;
}

/** Answers `GET /status` of a stand-in mail service: the status set for the path, else ready. */
function answerMailServiceStatus(request, response) {
  const status = statusByPath.get(request.url);
  if (status === 0) return request.socket.destroy();
  if (status !== undefined) return response.writeHead(status).end();
  return response.writeHead(200, { "content-type": "application/vnd.api+json" }).end(MAIL_SERVICE_STATUS);
}

/** Answers the requests held at a path and stops holding there. */
function answerHeld(path, held) {
  for (const response of heldByPath.get(path) ?? []) response.writeHead(held).end();
  heldByPath.delete(path);
}

createServer(async (request, response) => {
  const body = await bodyOf(request);
  if (request.method === "GET" && (request.url ?? "").endsWith(MAIL_SERVICE_STATUS_PATH)) {
    return answerMailServiceStatus(request, response);
  }
  if (request.method !== "POST") return response.writeHead(404).end();
  const path = pathFor(request.url ?? "/", body);
  const headers = Object.fromEntries(
    Object.entries(request.headers).map(([name, value]) => [
      name,
      Array.isArray(value) ? value.join(", ") : value,
    ]),
  );
  const held = heldByPath.get(path);
  const status = held === undefined ? statusOf(path) : undefined;
  if (status === 0) return request.socket.destroy();
  const receivedAt = Date.now();
  process.stdout.write(`${JSON.stringify({ delivery: { path, headers, body, status, receivedAt } })}\n`);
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
