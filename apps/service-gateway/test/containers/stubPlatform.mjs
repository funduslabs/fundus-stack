/**
 * @file A server that stands in for `service-platform` behind the gateway
 * under test (policy 06 § 6.3 (10)): the gateway's tests check what the
 * gateway sends it, which a Prism mock cannot record. On `PORT`, over HTTP:
 *
 * - `/api/platform/v1/health/*`: `200`.
 * - The gateway's lookup of an address (`x-fundus-lookup: address` with
 *   `x-fundus-admission: 1`): `OPERATOR_HOST` is the operator address, every
 *   other host the address of the active tenant `stub`, but for the names of
 *   `SERVICE_PORTS` below `service.test`, each the address of the stub service
 *   (`stubService.mjs`). Another spelling of such a name, also with a port or a
 *   trailing dot, is no address (`404`). The names of `SHUT_TENANTS` below
 *   `shut.test` are the addresses of suspended tenants and ended demos. The lookup fails with `503` for
 *   `broken.service.test` and is never answered for `silent.stub.test`.
 * - The gateway's lookup of the hosts of all service addresses
 *   (`x-fundus-lookup: service-addresses`).
 * - `/.well-known/fundus-openapi/v1`: the platform's OpenAPI document of
 *   `OPENAPI_FILE`.
 * - The gateway's token exchange (`client_id` `service-gateway`, audience
 *   `platform`): a JWT of its own, a different one for every exchange, for a
 *   session ID or token that starts with `user-` or `fcat_` (not
 *   `…unknown`), `400 invalid_grant` for any other.
 * - `/__test/mark/<n>`: `204`; the test's marker that every record before it
 *   has reached the log.
 * - `/__test/changing-document/<state>`: `204`; from now on the document of the
 *   service `changing` is `published`, `withdrawn` or `unreadable`.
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
import { changingDocumentOf, SAMPLE_DOCUMENT, startStubService } from "./stubService.mjs";

const port = Number(process.env.PORT);
const operatorHost = process.env.OPERATOR_HOST;

/** The services with an address of their own, `<slug>.service.test`, and the port of each. */
const SERVICE_PORTS = { sample: 8081, limited: 8081, unread: 8082, changing: 8083, broken: 8081 };

/**
 * What the lookup adds for the suspended tenants and ended demos, `<name>.shut.test`: `customer` as from every
 * platform, also one that knows no ended demo, `unknown` as from a newer one.
 */
const SHUT_TENANTS = {
  customer: {},
  english: {
    endedDemo: {
      locale: "en",
      keptUntil: "2099-01-24",
      contactUrl: "https://example.com/contact?a=1&b='\"<i>",
    },
  },
  german: { endedDemo: { locale: "de", keptUntil: "2099-01-24", contactUrl: "mailto:demos@example.com" } },
  dateless: { endedDemo: { locale: "en", contactUrl: "https://example.com/contact" } },
  contactless: { endedDemo: { locale: "en", keptUntil: "2099-01-24" } },
  bare: { endedDemo: { locale: "de" } },
  deleting: { isSuspended: false, endedDemo: { locale: "en", contactUrl: "https://example.com/contact" } },
  unknown: { endedDemo: { locale: "fr", keptUntil: "soon" } },
};
const openApiDocument = readFileSync(process.env.OPENAPI_FILE, "utf8");

/** The session IDs and tokens the stub knows: they start like this and end with the scenario's id. */
const KNOWN_CREDENTIAL = /^(?:user-|fcat_)(?!unknown)/u;

/** Where the gateway exchanges a credential. */
const TOKEN_PATH = "/api/platform/v1/auth/oauth/token";

/** Where the test marks the log. */
const MARK_PATH = /^\/__test\/mark\/(\d+)$/u;

/** Where the test changes the document of `changing`. */
const CHANGING_DOCUMENT_PATH = /^\/__test\/changing-document\/(published|withdrawn|unreadable)$/u;

/** The state of the document of `changing`. */
let changingDocument = "published";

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

/** Answers what a host is: a service address, the operator address, the address of the one tenant or none. */
async function answerAddress(response, host) {
  if (host === "silent.stub.test") return;
  if (host === "broken.service.test") return answer(response, 503, "{}");
  const slug = Object.keys(SERVICE_PORTS).find((name) => host === `${name}.service.test`);
  if (slug !== undefined) {
    const url = `http://stub-platform:${SERVICE_PORTS[slug]}/api/${slug}`;
    return answer(response, 200, JSON.stringify({ address: "service", slug, url }));
  }
  const shut = host.endsWith(".shut.test") ? SHUT_TENANTS[host.split(".")[0]] : undefined;
  if (shut !== undefined) {
    const tenant = { address: "tenant", tenantId: "shut", isSuspended: true, ...shut };
    return answer(response, 200, JSON.stringify(tenant));
  }
  // The gateway's server names a host it cannot read `_invalid_`.
  if (host === "_invalid_" || /\.service\.test/iu.test(host)) return answer(response, 404, "{}");
  const address =
    host.split(":")[0] === operatorHost
      ? { address: "operator" }
      : { address: "tenant", tenantId: "stub", isSuspended: false };
  return answer(response, 200, JSON.stringify(address));
}

/** Answers with a JSON body. */
function answer(response, status, body) {
  response.writeHead(status, { "content-type": "application/json" }).end(body);
}

/** Answers one request as described in the file comment. */
async function serve(incoming, response) {
  const request = await readRequest(incoming);
  const state = CHANGING_DOCUMENT_PATH.exec(request.path)?.[1];
  if (state !== undefined) {
    changingDocument = state;
    return response.writeHead(204).end();
  }
  const mark = MARK_PATH.exec(request.path);
  if (mark !== null) {
    record({ mark: Number(mark[1]) });
    return response.writeHead(204).end();
  }
  if (request.path.startsWith("/api/platform/v1/health/")) return answer(response, 200, "{}");
  if (request.headers["x-fundus-lookup"] === "address" && request.headers["x-fundus-admission"] === "1") {
    return answerAddress(response, request.host);
  }
  if (request.headers["x-fundus-lookup"] === "service-addresses") {
    const hosts = Object.keys(SERVICE_PORTS).map((slug) => `${slug}.service.test`);
    return answer(response, 200, JSON.stringify({ hosts }));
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

startStubService({ port: SERVICE_PORTS.sample, documentOf: () => SAMPLE_DOCUMENT, readRequest, record });
startStubService({ port: SERVICE_PORTS.unread, documentOf: () => undefined, readRequest, record });
startStubService({
  port: SERVICE_PORTS.changing,
  documentOf: () =>
    changingDocument === "unreadable" ? undefined : changingDocumentOf(changingDocument === "published"),
  readRequest,
  record,
});
