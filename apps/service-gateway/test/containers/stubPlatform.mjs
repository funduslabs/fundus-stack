/**
 * @file A server that stands in for `service-platform` behind the gateway
 * under test (policy 06 § 6.3 (10)): the gateway's tests check what the
 * gateway sends it, which a Prism mock cannot record. On `PORT`, over HTTP:
 *
 * - `/api/platform/v1/health/*`: `200`.
 * - The gateway's lookup of an address (`x-fundus-lookup: address` with
 *   `x-fundus-admission: 1`): `OPERATOR_HOST` is the operator address, every
 *   other host the address of the active tenant `stub`, but for
 *   `<slug>.service.test`, the address of the stub service (`stubService.mjs`)
 *   for the slug, on `SERVICE_PORT`, or of `unread`, on `UNREAD_SERVICE_PORT`.
 * - `/.well-known/fundus-openapi/v1`: the platform's OpenAPI document of
 *   `OPENAPI_FILE`.
 * - The gateway's token exchange (`client_id` `service-gateway`, audience
 *   `platform`): a JWT of its own, a different one for every exchange, for a
 *   session ID or token that starts with `user-` or `fcat_` (not
 *   `…unknown`), `400 invalid_grant` for any other.
 * - `/__test/mark/<n>`: `204`; the test's marker that every record before it
 *   has reached the log.
 * - Anything else: `200` with `{}`.
 *
 * It writes what it received as JSON lines on stdout, which the test reads
 * from the container's log: `{"request":{…}}` for every request it would
 * forward to the platform and for a client's read of the OpenAPI document
 * (with `x-forwarded-for`), `{"exchange":{…}}` for every exchange,
 * `{"issued":"<jwt>"}` for every JWT, `{"serviceRequest":{…}}` for every
 * request the stub service got and `{"mark":<n>}`.
 */
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { startStubService } from "./stubService.mjs";

const port = Number(process.env.PORT);
const operatorHost = process.env.OPERATOR_HOST;
const servicePort = Number(process.env.SERVICE_PORT);
const unreadServicePort = Number(process.env.UNREAD_SERVICE_PORT);
const openApiDocument = readFileSync(process.env.OPENAPI_FILE, "utf8");

/** The session IDs and tokens the stub knows: they start like this and end with the scenario's id. */
const KNOWN_CREDENTIAL = /^(?:user-|fcat_)(?!unknown)/u;

/** Where the gateway exchanges a credential. */
const TOKEN_PATH = "/api/platform/v1/auth/oauth/token";

/** Where the test marks the log. */
const MARK_PATH = /^\/__test\/mark\/(\d+)$/u;

/** The address of a service, `<slug>.service.test`. */
const SERVICE_HOST = /^([a-z]+)\.service\.test$/u;

/** Number of JWTs issued so far. */
let issuedCount = 0;

/** Writes one record for the test. */
function record(value) {
  process.stdout.write(`${JSON.stringify(value)}\n`);
}

/** One base64url part of a compact JWT. */
function partOf(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

/** A compact JWT the gateway can read the claims of. */
function jwtOf(number) {
  const claims = { sub: "stub-user", tenantId: "stub", jti: String(number) };
  return `${partOf({ alg: "RS256", typ: "at+jwt" })}.${partOf(claims)}.stub`;
}

/** Method, path, headers and body of a request. */
async function readRequest(incoming) {
  const chunks = [];
  for await (const chunk of incoming) chunks.push(chunk);
  const headers = Object.fromEntries(
    Object.entries(incoming.headers).map(([name, value]) => [
      name,
      Array.isArray(value) ? value.join(", ") : (value ?? ""),
    ]),
  );
  return {
    method: incoming.method ?? "GET",
    host: incoming.headers.host ?? "",
    path: incoming.url ?? "/",
    headers,
    body: Buffer.concat(chunks).toString("utf8"),
  };
}

/** What a host is: a service address, the operator address or the address of the one tenant. */
function addressOf(host) {
  const slug = SERVICE_HOST.exec(host)?.[1];
  if (slug !== undefined) {
    const servedAt = slug === "unread" ? unreadServicePort : servicePort;
    return { address: "service", slug, url: `http://stub-platform:${servedAt}/api/${slug}` };
  }
  if (host === operatorHost) return { address: "operator" };
  return { address: "tenant", tenantId: "stub", isSuspended: false };
}

/** Answers with a JSON body. */
function answer(response, status, body) {
  response.writeHead(status, { "content-type": "application/json" }).end(body);
}

/** Answers one request as described in the file comment. */
async function serve(incoming, response) {
  const request = await readRequest(incoming);
  const mark = MARK_PATH.exec(request.path);
  if (mark !== null) {
    record({ mark: Number(mark[1]) });
    return response.writeHead(204).end();
  }
  if (request.path.startsWith("/api/platform/v1/health/")) return answer(response, 200, "{}");
  if (request.headers["x-fundus-lookup"] === "address" && request.headers["x-fundus-admission"] === "1") {
    return answer(response, 200, JSON.stringify(addressOf(request.host.split(":")[0])));
  }
  if (request.path === "/.well-known/fundus-openapi/v1") {
    // The gateway reads it without a client address; a client's request it forwards carries one.
    if (request.headers["x-forwarded-for"] !== undefined) record({ request });
    return answer(response, 200, openApiDocument);
  }
  const form = new URLSearchParams(request.body);
  const isExchange =
    request.method === "POST" &&
    request.path === TOKEN_PATH &&
    form.get("grant_type") === "urn:ietf:params:oauth:grant-type:token-exchange" &&
    form.get("client_id") === "service-gateway" &&
    form.get("audience") === "platform";
  if (!isExchange) {
    record({ request });
    return answer(response, 200, "{}");
  }
  record({ exchange: request });
  if (!KNOWN_CREDENTIAL.test(form.get("subject_token") ?? "")) {
    return answer(response, 400, JSON.stringify({ error: "invalid_grant" }));
  }
  const token = jwtOf(issuedCount);
  issuedCount += 1;
  record({ issued: token });
  return answer(response, 200, JSON.stringify({ access_token: token, token_type: "Bearer", expires_in: 60 }));
}

createServer((incoming, response) => {
  serve(incoming, response).catch((error) => {
    process.stderr.write(`${String(error)}\n`);
    response.destroy();
  });
}).listen(port, () => process.stdout.write(`listening on ${port}\n`));

startStubService({ port: servicePort, isDocumented: true, readRequest, record });
startStubService({ port: unreadServicePort, isDocumented: false, readRequest, record });
