/**
 * @file The servers of a customer's network that the service tests start in
 * containers (policy 06 § 6.3 (6) and (9)), one per `ROLE`, on `PORT`:
 *
 * - `customer`: HTTPS that asks for a client certificate of `TLS_CA`;
 *   `[/<slug>]/.well-known/fundus-manifest` answers the JSON of the file
 *   `MANIFEST` with `{slug}` replaced by `<slug>`, or `404` while there is
 *   no such file, `/status/<code>` answers that status with a cookie,
 *   `/events` two server-sent events, anything else `200` with the path.
 * - `target`: HTTP, or HTTPS that asks for a client certificate of `TLS_CA`
 *   when `TLS_CERT` is set; `/redirect` answers `307` to loopback,
 *   `/echo-stream` sends the body back as it arrives, anything else `200`
 *   with what it received.
 * - `jwks`: `200` with the JSON Web Key Set `JWKS` for every request.
 * - `closing`: closes every connection at once.
 *
 * It appends what it received as JSON lines to `RECORDS`, which the test
 * reads from the container: `{"client":<common name>}` for every TLS
 * handshake, `{"manifest":{…}}` for every request of the manifest and
 * `{"request":{…}}` for every other request. It writes a record
 * before it answers, so a test that has the answer also finds the record;
 * the container's log would arrive later.
 */
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { createServer as createHttpServer } from "node:http";
import { createServer as createHttpsServer } from "node:https";
import { createServer as createTcpServer } from "node:net";
import { TLSSocket } from "node:tls";

const role = process.env.ROLE;
const port = Number(process.env.PORT);

/** Writes one record for the test, synchronously. */
function record(value) {
  appendFileSync(process.env.RECORDS ?? "", `${JSON.stringify(value)}\n`);
}

/** The common name of the client certificate of a request, `""` without one. */
function clientNameOf(socket) {
  return socket instanceof TLSSocket ? String(socket.getPeerCertificate().subject?.CN ?? "") : "";
}

/** The body of a request as text. */
async function bodyOf(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

/** The path of a manifest, below an optional first segment that names the slug. */
const MANIFEST_PATH = /^(?:\/([a-z0-9-]+))?\/\.well-known\/fundus-manifest$/u;

/** Answers the manifest of the file `MANIFEST`, or `404` while there is none. */
function answerManifest(response, slug) {
  const file = process.env.MANIFEST ?? "";
  if (!existsSync(file)) {
    response.writeHead(404, { "content-type": "application/json" }).end("{}");
    return;
  }
  const text = readFileSync(file, "utf8");
  response
    .writeHead(200, { "content-type": "application/json" })
    .end(slug === undefined ? text : text.replaceAll("{slug}", slug));
}

/** The answers of a customer service. */
async function answerAsCustomer(request, response) {
  const body = await bodyOf(request);
  const path = request.url ?? "";
  const manifest = MANIFEST_PATH.exec(path);
  record({
    [manifest === null ? "request" : "manifest"]: {
      clientName: clientNameOf(request.socket),
      method: request.method ?? "",
      path,
      token: (request.headers.authorization ?? "").replace(/^Bearer /u, ""),
      headers: request.headers,
      body,
    },
  });
  const status = /^\/status\/(\d{3})$/u.exec(path)?.[1];
  if (manifest !== null) {
    answerManifest(response, manifest[1]);
  } else if (status !== undefined) {
    response.writeHead(Number(status), {
      "content-type": "application/json",
      "set-cookie": "target=1; Path=/",
    });
    response.end(JSON.stringify({ error: "from the target" }));
  } else if (path === "/events") {
    response.writeHead(200, { "content-type": "text/event-stream" });
    response.write("data: one\n\n");
    setTimeout(() => response.end("data: two\n\n"), 50);
  } else {
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify({ ok: true, path }));
  }
}

/** The answers of a server of a customer that services call through the way out. */
async function answerAsTarget(request, response) {
  const received = {
    path: request.url ?? "",
    headers: request.headers,
    clientName: clientNameOf(request.socket),
  };
  record({ request: received });
  if (received.path === "/redirect") {
    response.writeHead(307, { location: "http://127.0.0.1/elsewhere" }).end();
  } else if (received.path === "/echo-stream") {
    response.writeHead(200, { "content-type": "application/octet-stream" }).flushHeaders();
    request.pipe(response);
  } else {
    const body = await bodyOf(request);
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify({ method: request.method, ...received, body }));
  }
}

/** The TLS options of the server, asking for a client certificate of the trusted authority. */
function tlsOptions() {
  return {
    cert: readFileSync(process.env.TLS_CERT ?? ""),
    key: readFileSync(process.env.TLS_KEY ?? ""),
    ca: readFileSync(process.env.TLS_CA ?? ""),
    requestCert: true,
    rejectUnauthorized: true,
  };
}

/** The server of the role. */
function serverOf() {
  if (role === "closing") return createTcpServer((socket) => socket.destroy());
  if (role === "jwks") {
    return createHttpServer((_request, response) => {
      response.writeHead(200, { "content-type": "application/json" }).end(process.env.JWKS);
    });
  }
  if (role === "customer") return createHttpsServer(tlsOptions(), answerAsCustomer);
  if (process.env.TLS_CERT === undefined) return createHttpServer(answerAsTarget);
  return createHttpsServer(tlsOptions(), answerAsTarget);
}

const server = serverOf();
server.on("secureConnection", (socket) => record({ client: clientNameOf(socket) }));
server.listen(port, () => console.error("listening"));
