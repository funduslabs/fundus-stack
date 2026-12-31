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
 * - `oidc`: OpenID Connect identity providers, one per first path segment,
 *   with the issuer `ISSUER_BASE/<name>` and an RSA key of their own:
 *   `/<name>/.well-known/openid-configuration` (a name that starts with
 *   `mismatch-` names another issuer there, `unusable-` a token endpoint
 *   with a user name, and `down-` answers `503`), `/<name>/jwks` (a name
 *   that starts with `keyless-` publishes an encryption key only) and
 *   `/<name>/token`. There is no login page: the test makes the code
 *   itself, as base64url JSON of what the provider checks (`clientId`,
 *   `clientSecret`, `redirectUri`, `codeChallenge`) and the `claims` of the
 *   ID token, which override the provider's own; with `badSignature` the
 *   token is signed by a key the provider does not publish. The token
 *   endpoint checks `client_secret_basic`, the `redirect_uri` and the PKCE
 *   verifier (its form, RFC 7636 § 4.1, and its challenge), like a real
 *   provider.
 * - `closing`: closes every connection at once.
 *
 * On `SIGUSR2` it stands for a server whose answer to the first packet of a
 * connection is lost: for `UNANSWERED_MS` the system drops every new
 * connection's packets, and the client's system sends them again after a
 * second (`loseFirstPackets`).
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
import { connect, createServer as createTcpServer } from "node:net";
import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto";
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

/** The keys of the identity providers by name: the published one and one that is not. */
const providerKeys = new Map();

/** The keys of the identity provider `name`, made at its first request. */
function keysOf(name) {
  if (!providerKeys.has(name)) {
    const pair = () => generateKeyPairSync("rsa", { modulusLength: 2048 });
    providerKeys.set(name, { published: pair(), other: pair() });
  }
  return providerKeys.get(name);
}

/** base64url of a string or buffer. */
function base64url(value) {
  return Buffer.from(value).toString("base64url");
}

/** An RS256 JWT of the payload with the key id `name`. */
function signJwt(name, payload, privateKey) {
  const header = base64url(JSON.stringify({ alg: "RS256", kid: name, typ: "JWT" }));
  const input = `${header}.${base64url(JSON.stringify(payload))}`;
  return `${input}.${sign("sha256", Buffer.from(input), privateKey).toString("base64url")}`;
}

/** Answers JSON. */
function answerJson(response, status, body) {
  response.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
}

/** The client id and secret of `Authorization: Basic`, form-decoded. */
function basicCredentialsOf(header) {
  const encoded = /^Basic (.+)$/u.exec(header ?? "")?.[1];
  if (encoded === undefined) return undefined;
  const [id = "", secret = ""] = Buffer.from(encoded, "base64").toString("utf8").split(":");
  return { id: decodeURIComponent(id), secret: decodeURIComponent(secret) };
}

/** The tokens of an authorization code, or the OAuth error that refuses it. */
function tokensOf(name, form, credentials) {
  let code;
  try {
    code = JSON.parse(Buffer.from(form.get("code") ?? "", "base64url").toString("utf8"));
  } catch {
    return { status: 400, body: { error: "invalid_grant" } };
  }
  if (credentials?.id !== code.clientId || credentials?.secret !== code.clientSecret)
    return { status: 401, body: { error: "invalid_client" } };
  const verifier = form.get("code_verifier") ?? "";
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const isValid =
    form.get("grant_type") === "authorization_code" &&
    /^[A-Za-z0-9._~-]{43,128}$/u.test(verifier) &&
    form.get("redirect_uri") === code.redirectUri &&
    challenge === code.codeChallenge;
  if (!isValid) return { status: 400, body: { error: "invalid_grant" } };
  const accessToken = randomBytes(32).toString("base64url");
  const atHash = createHash("sha256").update(accessToken).digest().subarray(0, 16).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const claims = { iss: `${process.env.ISSUER_BASE}/${name}`, aud: code.clientId, iat: now, exp: now + 300 };
  const keys = keysOf(name);
  const key = code.badSignature === true ? keys.other.privateKey : keys.published.privateKey;
  const idToken = signJwt(name, { ...claims, at_hash: atHash, ...code.claims }, key);
  return {
    status: 200,
    body: { access_token: accessToken, token_type: "Bearer", expires_in: 300, id_token: idToken },
  };
}

/** The answers of the identity providers. */
async function answerAsProvider(request, response) {
  const body = await bodyOf(request);
  const [, name = "", ...rest] = (request.url ?? "").split("?")[0].split("/");
  const path = `/${rest.join("/")}`;
  const issuer = `${process.env.ISSUER_BASE}/${name}`;
  if (path === "/.well-known/openid-configuration" && name.startsWith("down-")) {
    answerJson(response, 503, { error: "unavailable" });
  } else if (path === "/.well-known/openid-configuration") {
    answerJson(response, 200, {
      issuer: name.startsWith("mismatch-") ? `${issuer}-elsewhere` : issuer,
      authorization_endpoint: `${issuer}/authorize`,
      token_endpoint: name.startsWith("unusable-")
        ? issuer.replace("://", "://user@") + "/token"
        : `${issuer}/token`,
      jwks_uri: `${issuer}/jwks`,
      response_types_supported: ["code"],
      subject_types_supported: ["public"],
      id_token_signing_alg_values_supported: ["RS256"],
      token_endpoint_auth_methods_supported: ["client_secret_basic", "client_secret_post"],
    });
  } else if (path === "/jwks") {
    const jwk = keysOf(name).published.publicKey.export({ format: "jwk" });
    const use = name.startsWith("keyless-") ? "enc" : "sig";
    answerJson(response, 200, { keys: [{ ...jwk, kid: name, alg: "RS256", use }] });
  } else if (path === "/token" && request.method === "POST") {
    const form = new URLSearchParams(body);
    const credentials = basicCredentialsOf(request.headers.authorization);
    record({
      request: {
        path: request.url,
        clientId: credentials?.id ?? form.get("client_id") ?? "",
        authentication: credentials === undefined ? "client_secret_post" : "client_secret_basic",
      },
    });
    const answer = tokensOf(name, form, credentials);
    answerJson(response, answer.status, answer.body);
  } else {
    answerJson(response, 404, { error: "not_found" });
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
  if (role === "oidc") return createHttpServer(answerAsProvider);
  if (process.env.TLS_CERT === undefined) return createHttpServer(answerAsTarget);
  return createHttpsServer(tlsOptions(), answerAsTarget);
}

const server = serverOf();
server.on("secureConnection", (socket) => record({ client: clientNameOf(socket) }));

/** Shorter than the second after which a system sends an unanswered first packet again. */
const UNANSWERED_MS = 900;

/** One waiting connection; more are only taken while the server accepts them at once, as it does. */
const BACKLOG = 1;

/**
 * Fills the queue of the connections that wait to be accepted and accepts
 * none: Linux drops the first packet of every further one, without a refusal.
 */
function loseFirstPackets() {
  const waiting = Array.from({ length: BACKLOG + 2 }, () => connect(port, "127.0.0.1"));
  for (const socket of waiting) socket.on("error", () => {});
  // They are sent before the thread stands still, which accepts nothing then.
  setImmediate(() => {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, UNANSWERED_MS);
    for (const socket of waiting) socket.destroy();
  });
}

process.on("SIGUSR2", loseFirstPackets);
server.listen({ port, backlog: BACKLOG }, () => console.error("listening"));
