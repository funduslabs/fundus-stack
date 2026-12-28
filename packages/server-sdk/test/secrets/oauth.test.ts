import { createHash } from "node:crypto";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { err, ok } from "@fundusstack/platform-sdk/core";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  createKeyRing as createKeyRingResult,
  createOAuthConnectionClient as createOAuthConnectionClientResult,
  type IOAuthClientCredentials,
  type IOAuthConnectionClientConfig,
  type IOAuthGrant,
  type IOAuthTarget,
  type IOAuthWayOut,
  type ISecretResolver,
} from "@fundusstack/server-sdk/secrets";
import { parseSecretUri } from "@fundusstack/platform-sdk/secrets";
import type { StubOAuthCode } from "./interfaces/StubOAuthCode.ts";
import type { StubOAuthOptions } from "./interfaces/StubOAuthOptions.ts";
import type { StubOAuthRequest } from "./interfaces/StubOAuthRequest.ts";
import { unwrapped } from "./support/unwrapped.ts";

/** `createKeyRing` of the package, giving its value and throwing its error. */
const createKeyRing = unwrapped(createKeyRingResult);

/** `createOAuthConnectionClient` of the package, giving its value and throwing its error. */
const createOAuthConnectionClient = unwrapped(createOAuthConnectionClientResult);

const keyRing = createKeyRing({ active: "k1", keys: { k1: Buffer.alloc(32, 7).toString("base64") } });
const OWNER = { tenantId: "ten_a", principalId: "prn_alice" };
const ROW = { record: "connection", id: "con_1" };
const SESSION = "session-hash-1";
const REDIRECT_URI = "https://proxy.example.com/connections/con_1/callback";

/** Answers the requests to the stubs; a request no stub answers fails the test. */
const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

/** The port of the next stub, so that each one has an address of its own. */
let nextPort = 8440;

/**
 * Serves a stub OAuth authorization server and protected resource on an
 * address of its own: Protected Resource Metadata for `/mcp`, Authorization Server
 * Metadata, DCR, the token endpoint with PKCE and refresh rotation, and
 * revocation.
 */
function stubAuthorizationServer(options: StubOAuthOptions = {}) {
  const received: StubOAuthRequest[] = [];
  const clients = new Map<string, string | undefined>();
  const codes = new Map<string, StubOAuthCode>();
  const refreshTokens = new Map<string, string>();
  const revoked = new Set<string>();
  let counter = 0;
  const base = `http://127.0.0.1:${nextPort++}`;
  server.use(
    http.all(`${base}/*`, async ({ request }) => {
      const text = await request.text();
      const isJson = request.headers.get("content-type") === "application/json";
      const { pathname, search } = new URL(request.url);
      const entry: StubOAuthRequest = {
        method: request.method,
        path: `${pathname}${search}`,
        headers: Object.fromEntries(request.headers),
        form: new URLSearchParams(isJson ? "" : text),
        json: isJson ? JSON.parse(text) : undefined,
      };
      received.push(entry);
      const { status, body } = options.answer?.(entry) ?? route(entry);
      return new HttpResponse(body === undefined ? null : JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
      });
    }),
  );

  /** The stub's normal behaviour. */
  function route(request: StubOAuthRequest): { status: number; body?: unknown } {
    if (request.path === "/.well-known/oauth-protected-resource/mcp") {
      return {
        status: 200,
        body: {
          resource: `${base}/mcp`,
          authorization_servers: [base],
          scopes_supported: ["read", "write"],
          ...options.resourceMetadata,
        },
      };
    }
    if (request.path === "/.well-known/oauth-authorization-server") {
      return {
        status: 200,
        body: {
          issuer: base,
          authorization_endpoint: `${base}/authorize`,
          token_endpoint: `${base}/token`,
          registration_endpoint: `${base}/register`,
          revocation_endpoint: `${base}/revoke`,
          response_types_supported: ["code"],
          grant_types_supported: ["authorization_code", "refresh_token"],
          code_challenge_methods_supported: ["S256"],
          token_endpoint_auth_methods_supported: ["client_secret_basic", "client_secret_post", "none"],
          authorization_response_iss_parameter_supported: true,
          ...options.metadata,
        },
      };
    }
    if (request.path === "/register" && request.method === "POST") {
      counter += 1;
      const clientId = `client_${counter}`;
      const registration = request.json as { token_endpoint_auth_method: string; redirect_uris: string[] };
      const secret =
        registration.token_endpoint_auth_method === "none" ? undefined : `client-secret-${counter}`;
      clients.set(clientId, secret);
      return { status: 201, body: { ...registration, client_id: clientId, client_secret: secret } };
    }
    if (request.path === "/token" && request.method === "POST") return token(request);
    if (request.path === "/revoke" && request.method === "POST") {
      if (authenticated(request) === undefined) return { status: 401, body: { error: "invalid_client" } };
      revoked.add(request.form.get("token") ?? "");
      return { status: 200 };
    }
    return { status: 404 };
  }

  /** The client id, if the request authenticates a known client. */
  function authenticated(request: StubOAuthRequest): string | undefined {
    const basic = request.headers.authorization;
    if (basic !== undefined) {
      const [id, secret] = Buffer.from(basic.replace("Basic ", ""), "base64").toString().split(":");
      const clientId = decodeURIComponent(id ?? "");
      return clients.get(clientId) === decodeURIComponent(secret ?? "") ? clientId : undefined;
    }
    const id = request.form.get("client_id") ?? "";
    if (!clients.has(id)) return undefined;
    return clients.get(id) === (request.form.get("client_secret") ?? undefined) ? id : undefined;
  }

  /** The token endpoint. */
  function token(request: StubOAuthRequest): { status: number; body?: unknown } {
    const clientId = authenticated(request);
    if (clientId === undefined) return { status: 401, body: { error: "invalid_client" } };
    const form = request.form;
    if (form.get("resource") !== `${base}/mcp`) return { status: 400, body: { error: "invalid_target" } };
    if (form.get("grant_type") === "authorization_code") {
      const code = codes.get(form.get("code") ?? "");
      codes.delete(form.get("code") ?? "");
      const challenge = createHash("sha256")
        .update(form.get("code_verifier") ?? "")
        .digest("base64url");
      if (
        code === undefined ||
        code.challenge !== challenge ||
        code.clientId !== clientId ||
        code.redirectUri !== form.get("redirect_uri")
      ) {
        return { status: 400, body: { error: "invalid_grant", error_description: "leaked description" } };
      }
      return issue(clientId);
    }
    if (form.get("grant_type") === "refresh_token") {
      const refresh = form.get("refresh_token") ?? "";
      if (refreshTokens.get(refresh) !== clientId || revoked.has(refresh)) {
        return { status: 400, body: { error: "invalid_grant" } };
      }
      if (options.rotate !== false) refreshTokens.delete(refresh);
      return issue(clientId, options.rotate === false);
    }
    return { status: 400, body: { error: "unsupported_grant_type" } };
  }

  /** A new token response; without a refresh token when the old one is kept. */
  function issue(clientId: string, keepRefresh = false): { status: number; body: unknown } {
    counter += 1;
    const refresh = `refresh-${counter}`;
    if (!keepRefresh) refreshTokens.set(refresh, clientId);
    return {
      status: 200,
      body: {
        access_token: `access-${counter}`,
        token_type: "Bearer",
        expires_in: 3600,
        scope: "read",
        ...(keepRefresh ? {} : { refresh_token: refresh }),
      },
    };
  }

  return {
    base,
    received,
    revoked,
    /** Token endpoint requests so far. */
    tokenRequests: () => received.filter((request) => request.path === "/token").length,
    /** Registers a client by hand, as an administrator would. */
    preRegister(clientId: string, secret: string | undefined) {
      clients.set(clientId, secret);
    },
    /** The person approves at the authorization URL; returns the callback parameters. */
    authorize(authorizationUrl: string): Record<string, string> {
      const url = new URL(authorizationUrl);
      counter += 1;
      const code = `code-${counter}`;
      codes.set(code, {
        challenge: url.searchParams.get("code_challenge") ?? "",
        clientId: url.searchParams.get("client_id") ?? "",
        redirectUri: url.searchParams.get("redirect_uri") ?? "",
      });
      return { code, state: url.searchParams.get("state") ?? "", iss: base };
    },
  };
}

/** The stub's type. */
type Stub = ReturnType<typeof stubAuthorizationServer>;

/** A way out that calls the target directly, as the proxy would for an allowed address. */
const directWayOut: IOAuthWayOut = async (url, init) => ok(await fetch(url, init));

/** A client with the test key ring, allowed to call the stub on loopback. */
function oauthClient(overrides: Partial<IOAuthConnectionClientConfig> = {}) {
  return createOAuthConnectionClient({
    keyRing,
    isLoopbackAllowed: true,
    isAllowedUrl: () => true,
    wayOut: directWayOut,
    ...overrides,
  });
}

/** A `consumeState` backed by a set, as a table with a unique key would be. */
function stateStore() {
  const used = new Set<string>();
  return (id: string) => {
    if (used.has(id)) return Promise.resolve(false);
    used.add(id);
    return Promise.resolve(true);
  };
}

/** What a callback needs besides the parameters. */
function callbackOf(
  stub: Stub,
  oauth: ReturnType<typeof oauthClient>,
  target: IOAuthTarget,
  client: IOAuthClientCredentials,
) {
  const { url } = oauth.startAuthorization({
    target,
    client,
    owner: OWNER,
    redirectUri: REDIRECT_URI,
    sessionBinding: SESSION,
  });
  return {
    target,
    client,
    owner: OWNER,
    sessionBinding: SESSION,
    redirectUri: REDIRECT_URI,
    parameters: stub.authorize(url),
    associatedData: ROW,
    consumeState: stateStore(),
  };
}

/** Discovers the stub, registers a client and connects OWNER; returns everything the product would store. */
async function connect(stub: Stub, overrides: Partial<IOAuthConnectionClientConfig> = {}) {
  const oauth = oauthClient(overrides);
  const target = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
  const client = await oauth.registerClient({
    target,
    tenantId: OWNER.tenantId,
    redirectUris: [REDIRECT_URI],
    clientName: "Fundus Gateway",
  });
  const grant = await oauth.completeAuthorization(callbackOf(stub, oauth, target, client));
  return { oauth, target, client, grant };
}

/** The text with its middle character changed. */
function tampered(text: string): string {
  const middle = Math.floor(text.length / 2);
  return `${text.slice(0, middle)}${text[middle] === "A" ? "B" : "A"}${text.slice(middle + 1)}`;
}

/** The error a promise rejects with, or a function throws. */
async function errorOf(action: () => unknown): Promise<{ code?: string; message: string; cause?: unknown }> {
  try {
    await action();
  } catch (error) {
    return error as { code?: string; message: string };
  }
  throw new Error("expected an error");
}

describe("discoverOAuthTarget", () => {
  it("finds the authorization server through the resource's well-known metadata", async () => {
    const stub = stubAuthorizationServer({
      metadata: { revocation_endpoint_auth_methods_supported: ["client_secret_basic"] },
    });
    const target = await oauthClient().discoverOAuthTarget({ resource: `${stub.base}/mcp` });
    expect(target).toEqual({
      issuer: stub.base,
      resource: `${stub.base}/mcp`,
      authorizationEndpoint: `${stub.base}/authorize`,
      tokenEndpoint: `${stub.base}/token`,
      registrationEndpoint: `${stub.base}/register`,
      revocationEndpoint: `${stub.base}/revoke`,
      scopes: ["read", "write"],
      tokenEndpointAuthMethods: ["client_secret_basic", "client_secret_post", "none"],
      revocationEndpointAuthMethods: ["client_secret_basic"],
      isIssParameterSupported: true,
    });
    expect(stub.received.map((request) => request.path)).toEqual([
      "/.well-known/oauth-protected-resource/mcp",
      "/.well-known/oauth-authorization-server",
    ]);
  });

  it("follows the resource_metadata and scope of the Bearer challenge, not text in another challenge", async () => {
    const stub = stubAuthorizationServer({
      answer: (request) =>
        request.path === "/meta/prm"
          ? { status: 200, body: { resource: `${stub.base}/mcp`, authorization_servers: [stub.base] } }
          : undefined,
    });
    const target = await oauthClient().discoverOAuthTarget({
      resource: `${stub.base}/mcp`,
      wwwAuthenticate: `Basic realm="say Bearer resource_metadata=x", Negotiate abc==, Bearer error="invalid_token", resource_metadata="${stub.base}/meta/prm", scope="files:read files:write"`,
    });
    expect(target.scopes).toEqual(["files:read", "files:write"]);
    expect(stub.received[0]?.path).toBe("/meta/prm");
  });

  it("reads a Bearer challenge after a token68 credential with slashes", async () => {
    const stub = stubAuthorizationServer({
      answer: (request) =>
        request.path === "/meta/prm"
          ? { status: 200, body: { resource: `${stub.base}/mcp`, authorization_servers: [stub.base] } }
          : undefined,
    });
    await oauthClient().discoverOAuthTarget({
      resource: `${stub.base}/mcp`,
      wwwAuthenticate: `Negotiate a/b+c==, Bearer resource_metadata="${stub.base}/meta/prm"`,
    });
    expect(stub.received[0]?.path).toBe("/meta/prm");
  });

  it("keeps a resource path's trailing slash in the well-known URL", async () => {
    const stub = stubAuthorizationServer({
      answer: (request) =>
        request.path === "/.well-known/oauth-protected-resource/mcp/"
          ? { status: 200, body: { resource: `${stub.base}/mcp/`, authorization_servers: [stub.base] } }
          : undefined,
    });
    const target = await oauthClient().discoverOAuthTarget({ resource: `${stub.base}/mcp/` });
    expect(target.resource).toBe(`${stub.base}/mcp/`);
  });

  it("refuses an oversized response", async () => {
    const stub = stubAuthorizationServer({
      answer: (request) =>
        request.path.includes("protected-resource")
          ? { status: 200, body: { padding: "x".repeat(1_100_000) } }
          : undefined,
    });
    expect(
      await errorOf(() => oauthClient().discoverOAuthTarget({ resource: `${stub.base}/mcp` })),
    ).toMatchObject({
      code: "oauth_target_unavailable",
    });
  });

  it("keeps the resource's query in the well-known URL", async () => {
    const stub = stubAuthorizationServer({
      answer: (request) =>
        request.path === "/.well-known/oauth-protected-resource/mcp?tenant=acme"
          ? {
              status: 200,
              body: { resource: `${stub.base}/mcp?tenant=acme`, authorization_servers: [stub.base] },
            }
          : undefined,
    });
    const target = await oauthClient().discoverOAuthTarget({ resource: `${stub.base}/mcp?tenant=acme` });
    expect(target.resource).toBe(`${stub.base}/mcp?tenant=acme`);
  });

  it("takes a configured issuer, without a resource indicator, and the scopes of metadata that names it", async () => {
    const stub = stubAuthorizationServer({ resourceMetadata: { resource: "https://other.example" } });
    const target = await oauthClient().discoverOAuthTarget({
      resource: `${stub.base}/mcp`,
      issuer: stub.base,
    });
    expect(target.resource).toBeUndefined();
    expect(target.issuer).toBe(stub.base);
    expect(target.scopes).toEqual(["read", "write"]);
    expect(stub.received.map((request) => request.path)).toEqual([
      "/.well-known/oauth-protected-resource/mcp",
      "/.well-known/oauth-authorization-server",
    ]);
  });

  it("takes for a configured issuer the scopes of the challenge's resource_metadata, and lets the challenge's scope win", async () => {
    const stub = stubAuthorizationServer({
      answer: (request) =>
        request.path === "/meta/prm"
          ? {
              status: 200,
              body: {
                resource: stub.base,
                authorization_servers: [stub.base],
                scopes_supported: ["chat:write"],
              },
            }
          : undefined,
    });
    const challenge = `Bearer resource_metadata="${stub.base}/meta/prm"`;
    const fromMetadata = await oauthClient().discoverOAuthTarget({
      resource: `${stub.base}/mcp`,
      issuer: stub.base,
      wwwAuthenticate: challenge,
    });
    expect(fromMetadata.scopes).toEqual(["chat:write"]);
    expect(stub.received[0]?.path).toBe("/meta/prm");
    stub.received.length = 0;
    const fromChallenge = await oauthClient().discoverOAuthTarget({
      resource: `${stub.base}/mcp`,
      issuer: stub.base,
      wwwAuthenticate: `${challenge}, scope="files:read"`,
    });
    expect(fromChallenge.scopes).toEqual(["files:read"]);
    expect(stub.received.map((request) => request.path)).toEqual(["/.well-known/oauth-authorization-server"]);
  });

  it("takes no scopes for a configured issuer from metadata that names another issuer", async () => {
    const stub = stubAuthorizationServer({
      resourceMetadata: { authorization_servers: ["https://auth.other.example"] },
    });
    const target = await oauthClient().discoverOAuthTarget({
      resource: `${stub.base}/mcp`,
      issuer: stub.base,
    });
    expect(target.issuer).toBe(stub.base);
    expect(target.scopes).toBeUndefined();
  });

  it("discovers a configured issuer without scopes when the resource's metadata is missing, broken or unreachable", async () => {
    const answers: { status: number; body?: unknown }[] = [
      { status: 404 },
      { status: 503 },
      { status: 200, body: { resource: "x" } },
      { status: 200, body: "not metadata" },
    ];
    for (const answer of answers) {
      const stub = stubAuthorizationServer({
        answer: (request) => (request.path.includes("protected-resource") ? answer : undefined),
      });
      const target = await oauthClient().discoverOAuthTarget({
        resource: `${stub.base}/mcp`,
        issuer: stub.base,
      });
      expect(target.issuer).toBe(stub.base);
      expect(target.scopes).toBeUndefined();
      expect(target.authorizationEndpoint).toBe(`${stub.base}/authorize`);
    }
    const stub = stubAuthorizationServer();
    const unreachable = await oauthClient().discoverOAuthTarget({
      resource: `${stub.base}/mcp`,
      issuer: stub.base,
      wwwAuthenticate: `Bearer resource_metadata="http://127.0.0.1:1/prm"`,
    });
    expect(unreachable.scopes).toBeUndefined();
  });

  it("falls back to OpenID Connect Discovery", async () => {
    const stub = stubAuthorizationServer({
      answer: (request) => {
        if (request.path === "/.well-known/oauth-authorization-server") return { status: 404 };
        if (request.path === "/.well-known/openid-configuration") {
          return {
            status: 200,
            body: {
              issuer: stub.base,
              authorization_endpoint: `${stub.base}/authorize`,
              token_endpoint: `${stub.base}/token`,
              code_challenge_methods_supported: ["S256"],
            },
          };
        }
        return undefined;
      },
    });
    const target = await oauthClient().discoverOAuthTarget({ resource: `${stub.base}/mcp` });
    expect(target.registrationEndpoint).toBeUndefined();
    expect(target.tokenEndpointAuthMethods).toEqual(["client_secret_basic"]);
  });

  it("refuses metadata for another resource, even one that differs only in form, or another issuer", async () => {
    for (const resource of ["https://evil.example/mcp", "/mcp/"]) {
      const stub = stubAuthorizationServer({
        answer: (request) =>
          request.path === "/.well-known/oauth-protected-resource/mcp"
            ? {
                status: 200,
                body: {
                  resource: resource.startsWith("/") ? `${stub.base}${resource}` : resource,
                  authorization_servers: [stub.base],
                },
              }
            : undefined,
      });
      expect(
        await errorOf(() => oauthClient().discoverOAuthTarget({ resource: `${stub.base}/mcp` })),
      ).toMatchObject({
        code: "oauth_discovery_failed",
        message: "The resource's metadata names another resource.",
      });
    }
    const otherIssuer = stubAuthorizationServer({ metadata: { issuer: "https://evil.example" } });
    expect(
      await errorOf(() => oauthClient().discoverOAuthTarget({ resource: `${otherIssuer.base}/mcp` })),
    ).toMatchObject({
      code: "oauth_discovery_failed",
      message: "The authorization server names another issuer.",
    });
  });

  it("refuses an authorization server without S256 PKCE", async () => {
    const stub = stubAuthorizationServer({ metadata: { code_challenge_methods_supported: ["plain"] } });
    expect(
      await errorOf(() => oauthClient().discoverOAuthTarget({ resource: `${stub.base}/mcp` })),
    ).toMatchObject({
      code: "oauth_target_unsupported",
    });
  });

  it("refuses plain HTTP, loopback by default and URLs the product forbids", async () => {
    const discover = (resource: string, client = oauthClient()) =>
      errorOf(() => client.discoverOAuthTarget({ resource }));
    const strict = oauthClient({ isLoopbackAllowed: false });
    expect(await discover("http://mcp.example.com/mcp")).toMatchObject({
      message: "The resource must use HTTPS.",
    });
    for (const loopback of [
      "https://localhost./mcp",
      "https://localhost/",
      "https://app.localhost/",
      "https://127.0.0.2/mcp",
      "https://[::1]/mcp",
      "https://[::ffff:127.0.0.1]/",
    ]) {
      expect(await discover(loopback, strict)).toMatchObject({
        code: "oauth_url_forbidden",
        message: "The resource must not be a loopback address.",
      });
    }
    const stub = stubAuthorizationServer();
    expect(await discover(`${stub.base}/mcp`, strict)).toMatchObject({
      message: "The resource must not be a loopback address.",
    });
    const forbidding = oauthClient({ isAllowedUrl: (url) => url.hostname !== "127.0.0.1" });
    expect(await discover(`${stub.base}/mcp`, forbidding)).toMatchObject({
      message: "The resource is not allowed.",
    });
  });

  it("sends every call through the way out", async () => {
    const stub = stubAuthorizationServer();
    const redirects: string[] = [];
    const wayOut: IOAuthWayOut = async (url, init) => {
      redirects.push(init.redirect);
      return ok(await fetch(url, init));
    };
    const oauth = oauthClient({ wayOut });
    const target = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
    await oauth.registerClient({
      target,
      tenantId: OWNER.tenantId,
      redirectUris: [REDIRECT_URI],
      clientName: "Fundus Gateway",
    });
    expect(redirects).toHaveLength(stub.received.length);
    expect(new Set(redirects)).toEqual(new Set(["error"]));
  });

  it("leaves it to the way out which private addresses are reached", async () => {
    const discover = (resource: string, client: ReturnType<typeof oauthClient>) =>
      errorOf(() => client.discoverOAuthTarget({ resource }));
    const asked: string[] = [];
    const answering = (code: "bad_gateway" | "outbound_address_forbidden") => {
      const wayOut: IOAuthWayOut = async (url) => {
        asked.push(url.host);
        return err({ code, detail: "No answer." });
      };
      return createOAuthConnectionClient({ keyRing, isAllowedUrl: () => true, wayOut });
    };
    // A private address is the way out's to refuse or to reach.
    expect(await discover("https://10.0.0.5/mcp", answering("bad_gateway"))).toMatchObject({
      code: "oauth_target_unavailable",
    });
    // A name that resolves nowhere here: the proxy resolves it, not this service.
    expect(await discover("https://mcp.invalid/mcp", answering("outbound_address_forbidden"))).toMatchObject({
      code: "oauth_url_forbidden",
    });
    expect(asked).toContain("10.0.0.5");
    expect(asked).toContain("mcp.invalid");
  });

  it("keeps credentials in URLs out of errors", async () => {
    const error = await errorOf(() =>
      oauthClient().discoverOAuthTarget({ resource: "https://user:hunter2@mcp.example.com/mcp?key=s3cret" }),
    );
    expect(error).toMatchObject({
      code: "oauth_url_forbidden",
      cause: { url: "https://mcp.example.com" },
    });
    expect(JSON.stringify(error) + error.message).not.toMatch(/hunter2|s3cret/);
  });

  it("does not follow redirects", async () => {
    const stub = stubAuthorizationServer({
      answer: (request) => (request.path.includes("protected-resource") ? { status: 302 } : undefined),
    });
    expect(
      await errorOf(() => oauthClient().discoverOAuthTarget({ resource: `${stub.base}/mcp` })),
    ).toMatchObject({
      code: "oauth_target_unavailable",
    });
  });

  it("reports a target without metadata", async () => {
    const stub = stubAuthorizationServer({
      answer: (request) => (request.path.includes("protected-resource") ? { status: 404 } : undefined),
    });
    expect(
      await errorOf(() => oauthClient().discoverOAuthTarget({ resource: `${stub.base}/mcp` })),
    ).toMatchObject({
      code: "oauth_discovery_failed",
    });
    expect(stub.received.map((request) => request.path)).toEqual([
      "/.well-known/oauth-protected-resource/mcp",
      "/.well-known/oauth-protected-resource",
    ]);
  });
});

describe("registerClient", () => {
  it("registers a confidential client and returns its secret encrypted", async () => {
    const stub = stubAuthorizationServer();
    const oauth = oauthClient();
    const target = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
    const client = await oauth.registerClient({
      target,
      tenantId: "ten_a",
      redirectUris: [REDIRECT_URI],
      clientName: "Fundus Gateway",
    });
    expect(client).toMatchObject({
      issuer: stub.base,
      clientId: "client_1",
      tokenEndpointAuthMethod: "client_secret_basic",
    });
    expect(JSON.stringify(client)).not.toContain("client-secret-1");
    expect(stub.received.at(-1)?.json).toEqual({
      client_name: "Fundus Gateway",
      redirect_uris: [REDIRECT_URI],
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: "client_secret_basic",
      scope: "read write",
    });
  });

  it("refuses a target without registration or without a common authentication method", async () => {
    const stub = stubAuthorizationServer();
    const oauth = oauthClient();
    const target = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
    const { registrationEndpoint: _, ...withoutRegistration } = target;
    const register = (registeredAt: IOAuthTarget) =>
      errorOf(() =>
        oauth.registerClient({
          target: registeredAt,
          tenantId: "ten_a",
          redirectUris: [REDIRECT_URI],
          clientName: "x",
        }),
      );
    expect(await register(withoutRegistration)).toMatchObject({ code: "oauth_target_unsupported" });
    expect(await register({ ...target, tokenEndpointAuthMethods: ["private_key_jwt"] })).toMatchObject({
      code: "oauth_target_unsupported",
    });
    expect(stub.received.filter((request) => request.path === "/register")).toHaveLength(0);
  });

  it("refuses a registration that changed the redirect URIs or dropped the code grant", async () => {
    for (const change of [
      { redirect_uris: ["https://evil.example/cb"] },
      { redirect_uris: undefined },
      { redirect_uris: [REDIRECT_URI], grant_types: ["authorization_code"] },
      { redirect_uris: [REDIRECT_URI], token_endpoint_auth_method: "private_key_jwt" },
    ]) {
      const stub = stubAuthorizationServer({
        answer: (request) =>
          request.path === "/register"
            ? { status: 201, body: { client_id: "c", client_secret: "s", ...change } }
            : undefined,
      });
      const oauth = oauthClient();
      const target = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
      expect(
        await errorOf(() =>
          oauth.registerClient({ target, tenantId: "ten_a", redirectUris: [REDIRECT_URI], clientName: "x" }),
        ),
      ).toMatchObject({ code: "oauth_target_rejected" });
    }
  });
});

describe("authorization code with PKCE", () => {
  it("connects a person and returns tokens only encrypted", async () => {
    const stub = stubAuthorizationServer();
    const oauth = oauthClient();
    const target = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
    const client = await oauth.registerClient({
      target,
      tenantId: "ten_a",
      redirectUris: [REDIRECT_URI],
      clientName: "x",
    });
    const request = oauth.startAuthorization({
      target,
      client,
      owner: OWNER,
      redirectUri: REDIRECT_URI,
      sessionBinding: SESSION,
      context: "con_1",
    });
    const url = new URL(request.url);
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      response_type: "code",
      client_id: "client_1",
      redirect_uri: REDIRECT_URI,
      code_challenge_method: "S256",
      scope: "read write",
      resource: `${stub.base}/mcp`,
      state: request.state,
    });
    expect(url.searchParams.get("code_challenge")).toMatch(/^[\w-]{43}$/);
    expect(
      oauth.readAuthorizationState({ state: request.state, owner: OWNER, sessionBinding: SESSION }),
    ).toEqual({
      id: request.id,
      issuer: stub.base,
      clientId: "client_1",
      context: "con_1",
    });

    const consumed: string[] = [];
    const grant = await oauth.completeAuthorization({
      target,
      client,
      owner: OWNER,
      sessionBinding: SESSION,
      redirectUri: REDIRECT_URI,
      parameters: stub.authorize(request.url),
      associatedData: ROW,
      consumeState: (id) => {
        consumed.push(id);
        return Promise.resolve(true);
      },
    });
    expect(consumed).toEqual([request.id]);
    expect(grant).toMatchObject({ issuer: stub.base, clientId: "client_1", scopes: ["read"] });
    expect(grant.expiresAt?.getTime()).toBeGreaterThan(Date.now() + 3500_000);
    expect(JSON.stringify(grant)).not.toMatch(/access-|refresh-/);
    expect(oauth.accessTokenOf({ grant, owner: OWNER, associatedData: ROW })).toMatch(/^access-/);
    const exchange = stub.received.at(-1);
    expect(exchange?.headers.authorization).toMatch(/^Basic /);
    expect(exchange?.form.get("code_verifier")).toMatch(/^[\w-]{43}$/);
  });

  it("binds the state to the person, tenant, browser session, target and lifetime", async () => {
    const stub = stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    const { state } = oauth.startAuthorization({
      target,
      client,
      owner: OWNER,
      redirectUri: REDIRECT_URI,
      sessionBinding: SESSION,
    });
    for (const [owner, sessionBinding] of [
      [{ ...OWNER, principalId: "prn_mallory" }, SESSION],
      [{ ...OWNER, tenantId: "ten_b" }, SESSION],
      [OWNER, "session-hash-2"],
    ] as const) {
      expect(
        await errorOf(() => oauth.readAuthorizationState({ state, owner, sessionBinding })),
      ).toMatchObject({
        code: "oauth_state_invalid",
      });
    }
    expect(
      await errorOf(() =>
        oauth.readAuthorizationState({ state: tampered(state), owner: OWNER, sessionBinding: SESSION }),
      ),
    ).toMatchObject({ code: "oauth_state_invalid" });
    const callback = callbackOf(stub, oauth, target, client);
    expect(
      await errorOf(() =>
        oauth.completeAuthorization({ ...callback, client: { ...client, clientId: "client_other" } }),
      ),
    ).toMatchObject({ code: "oauth_state_invalid" });

    const shortLived = oauthClient({ authorizationTtl: 1 });
    const expiring = shortLived.startAuthorization({
      target,
      client,
      owner: OWNER,
      redirectUri: REDIRECT_URI,
      sessionBinding: SESSION,
    });
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(
      await errorOf(() =>
        shortLived.readAuthorizationState({ state: expiring.state, owner: OWNER, sessionBinding: SESSION }),
      ),
    ).toMatchObject({ code: "oauth_state_invalid", message: "The authorization has expired; start again." });
  });

  it("refuses a redirect URI with a query", async () => {
    const stub = stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    expect(
      await errorOf(() =>
        oauth.startAuthorization({
          target,
          client,
          owner: OWNER,
          redirectUri: `${REDIRECT_URI}?x=1`,
          sessionBinding: SESSION,
        }),
      ),
    ).toMatchObject({ code: "invalid_config" });
  });

  it("checks the callback's shape before using up the state", async () => {
    const stub = stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    const callback = callbackOf(stub, oauth, target, client);
    let consumed = 0;
    const consumeState = () => {
      consumed += 1;
      return Promise.resolve(true);
    };
    for (const parameters of [
      { ...callback.parameters, error: "access_denied" },
      { ...callback.parameters, code: undefined },
      { ...callback.parameters, iss: [stub.base, stub.base] },
      { ...callback.parameters, code: ["a", "b"] },
    ]) {
      expect(
        await errorOf(() => oauth.completeAuthorization({ ...callback, parameters, consumeState })),
      ).toMatchObject({
        code: "oauth_callback_invalid",
      });
    }
    expect(consumed).toBe(0);
  });

  it("keeps the issuer check and token endpoint of the start even if the target changes", async () => {
    const stub = stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    const callback = callbackOf(stub, oauth, target, client);
    const before = stub.tokenRequests();
    expect(
      await errorOf(() =>
        oauth.completeAuthorization({
          ...callback,
          target: { ...target, isIssParameterSupported: false },
          parameters: { ...callback.parameters, iss: undefined },
        }),
      ),
    ).toMatchObject({ code: "oauth_callback_invalid" });
    expect(
      await errorOf(() =>
        oauth.completeAuthorization({
          ...callback,
          target: { ...target, tokenEndpoint: `${stub.base}/other-token` },
        }),
      ),
    ).toMatchObject({ code: "oauth_state_invalid" });
    expect(stub.tokenRequests()).toBe(before);
  });

  it("uses a state once, even with a fresh code", async () => {
    const stub = stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    const callback = callbackOf(stub, oauth, target, client);
    await oauth.completeAuthorization(callback);
    const before = stub.tokenRequests();
    const { code } = stub.authorize(
      oauth.startAuthorization({
        target,
        client,
        owner: OWNER,
        redirectUri: REDIRECT_URI,
        sessionBinding: SESSION,
      }).url,
    );
    expect(
      await errorOf(() =>
        oauth.completeAuthorization({ ...callback, parameters: { ...callback.parameters, code } }),
      ),
    ).toMatchObject({ code: "oauth_state_invalid", message: "The authorization was already completed." });
    expect(stub.tokenRequests()).toBe(before);
  });

  it("refuses mixed-up callbacks before any token request", async () => {
    const stub = stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    const before = stub.tokenRequests();
    const callback = callbackOf(stub, oauth, target, client);
    const complete = (overrides: Record<string, unknown>, targetOverrides: Partial<IOAuthTarget> = {}) =>
      errorOf(() =>
        oauth.completeAuthorization({
          ...callback,
          target: { ...target, ...targetOverrides },
          ...overrides,
          parameters: { ...callback.parameters, ...(overrides["parameters"] as object) },
        }),
      );
    expect(
      await complete({ redirectUri: "https://proxy.example.com/connections/con_2/callback" }),
    ).toMatchObject({
      code: "oauth_callback_invalid",
      message: "The callback arrived at another redirect URI.",
    });
    expect(
      await complete(
        {
          redirectUri: "https://proxy.example.com/connections/con_2/callback",
          parameters: { iss: undefined },
        },
        { isIssParameterSupported: false },
      ),
    ).toMatchObject({ code: "oauth_callback_invalid" });
    expect(await complete({ parameters: { iss: "https://evil.example" } })).toMatchObject({
      code: "oauth_callback_invalid",
      message: "The callback names another issuer.",
    });
    expect(await complete({ parameters: { iss: undefined } })).toMatchObject({
      code: "oauth_callback_invalid",
    });
    expect(stub.tokenRequests()).toBe(before);
  });

  it("reports a denial with known error codes only", async () => {
    const stub = stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    const callback = callbackOf(stub, oauth, target, client);
    const denied = await errorOf(() =>
      oauth.completeAuthorization({
        ...callback,
        parameters: {
          ...callback.parameters,
          code: undefined,
          error: "access_denied",
          error_description: "no",
        },
      }),
    );
    expect(denied).toMatchObject({ code: "oauth_authorization_denied", cause: { error: "access_denied" } });
    const second = callbackOf(stub, oauth, target, client);
    const echoed = await errorOf(() =>
      oauth.completeAuthorization({
        ...second,
        parameters: { ...second.parameters, code: undefined, error: "token-abc123" },
      }),
    );
    expect(echoed).toMatchObject({ code: "oauth_authorization_denied" });
    expect(JSON.stringify(echoed)).not.toContain("token-abc123");
  });

  it("fails a code exchanged with the wrong verifier, without the target's description", async () => {
    const stub = stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    const first = oauth.startAuthorization({
      target,
      client,
      owner: OWNER,
      redirectUri: REDIRECT_URI,
      sessionBinding: SESSION,
    });
    const callback = callbackOf(stub, oauth, target, client);
    const error = await errorOf(() =>
      oauth.completeAuthorization({
        ...callback,
        parameters: { ...stub.authorize(first.url), state: callback.parameters["state"] },
      }),
    );
    expect(error).toMatchObject({ code: "oauth_grant_invalid", cause: { error: "invalid_grant" } });
    expect(JSON.stringify(error) + error.message).not.toContain("leaked description");
  });

  it("keeps an error code that echoes a credential out of the cause", async () => {
    const stub = stubAuthorizationServer({
      answer: (request) =>
        request.path === "/token" ? { status: 400, body: { error: "client-secret-1" } } : undefined,
    });
    const error = await errorOf(() => connect(stub));
    expect(error).toMatchObject({ code: "oauth_target_rejected" });
    expect(JSON.stringify({ ...error, cause: error.cause })).not.toContain("client-secret-1");
  });

  it("requires the connection row before exchanging the code", async () => {
    const stub = stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    const before = stub.tokenRequests();
    expect(
      await errorOf(() =>
        oauth.completeAuthorization({
          ...callbackOf(stub, oauth, target, client),
          associatedData: {} as typeof ROW,
        }),
      ),
    ).toMatchObject({ code: "internal" });
    expect(stub.tokenRequests()).toBe(before);
  });
});

describe("tokens", () => {
  it("binds the tokens to the person and the connection row", async () => {
    const stub = stubAuthorizationServer();
    const { oauth, grant } = await connect(stub);
    expect(
      await errorOf(() =>
        oauth.accessTokenOf({ grant, owner: { ...OWNER, principalId: "prn_bob" }, associatedData: ROW }),
      ),
    ).toMatchObject({ code: "secret_decryption_failed" });
    expect(
      await errorOf(() =>
        oauth.accessTokenOf({ grant, owner: OWNER, associatedData: { ...ROW, id: "con_2" } }),
      ),
    ).toMatchObject({ code: "secret_decryption_failed" });
    const swapped: IOAuthGrant = { ...grant, accessToken: grant.refreshToken as string };
    expect(
      await errorOf(() => oauth.accessTokenOf({ grant: swapped, owner: OWNER, associatedData: ROW })),
    ).toMatchObject({
      code: "secret_decryption_failed",
    });
  });

  it("refreshes with rotation and reports the old refresh token as an invalid grant", async () => {
    const stub = stubAuthorizationServer();
    const { oauth, target, client, grant } = await connect(stub);
    const refreshed = await oauth.refreshGrant({ target, client, grant, owner: OWNER, associatedData: ROW });
    expect(refreshed.refreshToken).not.toBe(grant.refreshToken);
    expect(oauth.accessTokenOf({ grant: refreshed, owner: OWNER, associatedData: ROW })).not.toBe(
      oauth.accessTokenOf({ grant, owner: OWNER, associatedData: ROW }),
    );
    expect(stub.received.at(-1)?.form.get("resource")).toBe(`${stub.base}/mcp`);
    expect(
      await errorOf(() => oauth.refreshGrant({ target, client, grant, owner: OWNER, associatedData: ROW })),
    ).toMatchObject({ code: "oauth_grant_invalid", status: 409 });
    expect(
      (await oauth.refreshGrant({ target, client, grant: refreshed, owner: OWNER, associatedData: ROW }))
        .issuer,
    ).toBe(stub.base);
  });

  it("keeps the refresh token when the target does not rotate", async () => {
    const stub = stubAuthorizationServer({ rotate: false });
    const { oauth, target, client, grant } = await connect(stub);
    const refreshed = await oauth.refreshGrant({ target, client, grant, owner: OWNER, associatedData: ROW });
    expect(refreshed.refreshToken).toBe(grant.refreshToken);
    expect(refreshed.accessToken).not.toBe(grant.accessToken);
  });

  it("revokes the grant at the target, after which refresh fails", async () => {
    const stub = stubAuthorizationServer({ rotate: false });
    const { oauth, target, client, grant } = await connect(stub);
    expect(await oauth.revokeGrant({ target, client, grant, owner: OWNER, associatedData: ROW })).toEqual({
      isRevoked: true,
    });
    expect(stub.received.at(-1)?.form.get("token_type_hint")).toBe("refresh_token");
    expect([...stub.revoked][0]).toMatch(/^refresh-/);
    expect(
      await errorOf(() => oauth.refreshGrant({ target, client, grant, owner: OWNER, associatedData: ROW })),
    ).toMatchObject({ code: "oauth_grant_invalid" });
    const { revocationEndpoint: _, ...withoutRevocation } = target;
    expect(
      await oauth.revokeGrant({
        target: withoutRevocation,
        client,
        grant,
        owner: OWNER,
        associatedData: ROW,
      }),
    ).toEqual({ isRevoked: false });
  });

  it("authenticates at the revocation endpoint the way it accepts", async () => {
    const stub = stubAuthorizationServer({
      metadata: { revocation_endpoint_auth_methods_supported: ["client_secret_post"] },
    });
    const { oauth, target, client, grant } = await connect(stub);
    expect(client.tokenEndpointAuthMethod).toBe("client_secret_basic");
    expect(await oauth.revokeGrant({ target, client, grant, owner: OWNER, associatedData: ROW })).toEqual({
      isRevoked: true,
    });
    const revocation = stub.received.at(-1);
    expect(revocation?.headers.authorization).toBeUndefined();
    expect(revocation?.form.get("client_secret")).toBe("client-secret-1");
  });

  it("authenticates at a revocation endpoint that names no methods with HTTP Basic", async () => {
    const stub = stubAuthorizationServer({ rotate: false });
    stub.preRegister("proxy", "pre-registered-secret");
    const oauth = oauthClient({
      secretResolver: { resolve: () => Promise.resolve(ok({ value: "pre-registered-secret" })) },
    });
    const target = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
    const client: IOAuthClientCredentials = {
      issuer: stub.base,
      clientId: "proxy",
      tokenEndpointAuthMethod: "client_secret_post",
      clientSecret: { reference: "secret://oauth/jira/CLIENT_SECRET" },
    };
    const grant = await oauth.completeAuthorization(callbackOf(stub, oauth, target, client));
    expect(await oauth.revokeGrant({ target, client, grant, owner: OWNER, associatedData: ROW })).toEqual({
      isRevoked: true,
    });
    expect(stub.received.at(-1)?.headers.authorization).toMatch(/^Basic /);
  });

  it("refuses a grant used with another client", async () => {
    const stub = stubAuthorizationServer();
    const { oauth, target, client, grant } = await connect(stub);
    expect(
      await errorOf(() =>
        oauth.refreshGrant({
          target,
          client: { ...client, clientId: "other" },
          grant,
          owner: OWNER,
          associatedData: ROW,
        }),
      ),
    ).toMatchObject({ code: "internal" });
  });
});

describe("pre-registered clients", () => {
  /** A resolver that records what it resolves. */
  function recordingResolver(resolved: string[]): ISecretResolver {
    return {
      resolve: (input, { tenantId }) => {
        const reference = typeof input === "string" ? parseSecretUri(input) : input;
        resolved.push(`${tenantId}:${reference?.folder ?? ""}`);
        return Promise.resolve(ok({ value: "pre-registered-secret" }));
      },
    };
  }

  it("resolves the client secret reference for the tenant", async () => {
    const stub = stubAuthorizationServer();
    stub.preRegister("proxy", "pre-registered-secret");
    const resolved: string[] = [];
    const oauth = oauthClient({ secretResolver: recordingResolver(resolved) });
    const target = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
    const client: IOAuthClientCredentials = {
      issuer: stub.base,
      clientId: "proxy",
      tokenEndpointAuthMethod: "client_secret_post",
      clientSecret: { reference: "secret://oauth/jira/CLIENT_SECRET" },
    };
    const grant = await oauth.completeAuthorization(callbackOf(stub, oauth, target, client));
    expect(grant.clientId).toBe("proxy");
    expect(resolved).toEqual(["ten_a:/oauth/jira"]);
    expect(stub.received.at(-1)?.form.get("client_secret")).toBe("pre-registered-secret");
  });

  it("never sends a client's secret to another issuer", async () => {
    const stub = stubAuthorizationServer();
    const resolved: string[] = [];
    const oauth = oauthClient({ secretResolver: recordingResolver(resolved) });
    const target = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
    const client: IOAuthClientCredentials = {
      issuer: "https://auth.vendor.example",
      clientId: "proxy",
      tokenEndpointAuthMethod: "client_secret_post",
      clientSecret: { reference: "secret://oauth/jira/CLIENT_SECRET" },
    };
    expect(
      await errorOf(() =>
        oauth.startAuthorization({
          target,
          client,
          owner: OWNER,
          redirectUri: REDIRECT_URI,
          sessionBinding: SESSION,
        }),
      ),
    ).toMatchObject({ code: "oauth_client_invalid" });
    const registered = await oauth.registerClient({
      target,
      tenantId: "ten_a",
      redirectUris: [REDIRECT_URI],
      clientName: "x",
    });
    const callback = callbackOf(stub, oauth, target, registered);
    const before = stub.tokenRequests();
    expect(
      await errorOf(() =>
        oauth.completeAuthorization({ ...callback, client: { ...client, clientId: registered.clientId } }),
      ),
    ).toMatchObject({
      code: "oauth_client_invalid",
    });
    expect(resolved).toEqual([]);
    expect(stub.tokenRequests()).toBe(before);
  });

  it("does not use a registered client's secret for another tenant", async () => {
    const stub = stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    const owner = { tenantId: "ten_b", principalId: "prn_bob" };
    const { url } = oauth.startAuthorization({
      target,
      client,
      owner,
      redirectUri: REDIRECT_URI,
      sessionBinding: SESSION,
    });
    expect(
      await errorOf(() =>
        oauth.completeAuthorization({
          target,
          client,
          owner,
          sessionBinding: SESSION,
          redirectUri: REDIRECT_URI,
          parameters: stub.authorize(url),
          associatedData: ROW,
          consumeState: stateStore(),
        }),
      ),
    ).toMatchObject({ code: "secret_decryption_failed" });
  });
});

describe("moving to other keys", () => {
  /** A key ring whose one key has id "1", as a data key's first version has. */
  const dataKeyRing = createKeyRing({ active: "1", keys: { 1: Buffer.alloc(32, 9).toString("base64") } });
  /** The installation's key ring before the move, with the same key id as the data key. */
  const installationKeyRing = createKeyRing({
    active: "1",
    keys: { 1: Buffer.alloc(32, 8).toString("base64") },
  });

  it("reads ciphertexts of a previous key ring and moves them to the active key", async () => {
    const stub = stubAuthorizationServer();
    const before = await connect(stub, { keyRing: installationKeyRing });
    const oauth = oauthClient({ keyRing: dataKeyRing, previousKeyRings: [installationKeyRing] });
    const plain = before.oauth.accessTokenOf({ grant: before.grant, owner: OWNER, associatedData: ROW });
    expect(oauth.accessTokenOf({ grant: before.grant, owner: OWNER, associatedData: ROW })).toBe(plain);

    const grant = oauth.reEncryptGrant({ grant: before.grant, owner: OWNER, associatedData: ROW });
    const client = oauth.reEncryptClientSecret({ client: before.client, tenantId: OWNER.tenantId });
    expect(grant.accessToken).not.toBe(before.grant.accessToken);
    expect(grant.refreshToken).not.toBe(before.grant.refreshToken);
    expect(client.clientSecret).not.toEqual(before.client.clientSecret);
    expect(oauth.reEncryptGrant({ grant, owner: OWNER, associatedData: ROW })).toBe(grant);
    expect(oauth.reEncryptClientSecret({ client, tenantId: OWNER.tenantId })).toBe(client);

    const moved = oauthClient({ keyRing: dataKeyRing });
    expect(moved.accessTokenOf({ grant, owner: OWNER, associatedData: ROW })).toBe(plain);
    const refreshed = await moved.refreshGrant({
      target: before.target,
      client,
      grant,
      owner: OWNER,
      associatedData: ROW,
    });
    expect(refreshed.issuer).toBe(stub.base);
    expect(
      await errorOf(() => moved.accessTokenOf({ grant: before.grant, owner: OWNER, associatedData: ROW })),
    ).toMatchObject({ code: "secret_decryption_failed" });
  });

  it("keeps the binding when it moves a grant", async () => {
    const stub = stubAuthorizationServer();
    const { grant } = await connect(stub, { keyRing: installationKeyRing });
    const oauth = oauthClient({ keyRing: dataKeyRing, previousKeyRings: [installationKeyRing] });
    expect(
      await errorOf(() =>
        oauth.reEncryptGrant({ grant, owner: OWNER, associatedData: { ...ROW, id: "con_2" } }),
      ),
    ).toMatchObject({ code: "secret_decryption_failed" });
  });

  it("does not read another tenant's ciphertexts with a tenant's data key", async () => {
    const stub = stubAuthorizationServer();
    const { grant } = await connect(stub, { keyRing: dataKeyRing });
    const otherTenant = createKeyRing({ active: "1", keys: { 1: Buffer.alloc(32, 10).toString("base64") } });
    expect(
      await errorOf(() =>
        oauthClient({ keyRing: otherTenant }).accessTokenOf({ grant, owner: OWNER, associatedData: ROW }),
      ),
    ).toMatchObject({ code: "secret_decryption_failed" });
  });

  it("encrypts a pre-registered client's secret, bound to its tenant, issuer and client", async () => {
    const stub = stubAuthorizationServer();
    stub.preRegister("proxy", "pre-registered-secret");
    const oauth = oauthClient({ keyRing: dataKeyRing });
    const target = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
    const clientSecret = oauth.encryptClientSecret({
      tenantId: OWNER.tenantId,
      issuer: stub.base,
      clientId: "proxy",
      clientSecret: "pre-registered-secret",
    });
    expect(JSON.stringify(clientSecret)).not.toContain("pre-registered-secret");
    const client: IOAuthClientCredentials = {
      issuer: stub.base,
      clientId: "proxy",
      tokenEndpointAuthMethod: "client_secret_post",
      clientSecret,
    };
    const grant = await oauth.completeAuthorization(callbackOf(stub, oauth, target, client));
    expect(grant.clientId).toBe("proxy");
    expect(stub.received.at(-1)?.form.get("client_secret")).toBe("pre-registered-secret");
    expect(oauth.reEncryptClientSecret({ client, tenantId: OWNER.tenantId })).toBe(client);
    expect(await errorOf(() => oauth.reEncryptClientSecret({ client, tenantId: "ten_b" }))).toMatchObject({
      code: "secret_decryption_failed",
    });
  });
});
