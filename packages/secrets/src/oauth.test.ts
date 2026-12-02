import { createHash } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import {
  createKeyRing,
  createOAuthConnectionClient,
  createSecretResolver,
  type OAuthClientCredentials,
  type OAuthConnectionClientConfig,
  type OAuthGrant,
  type OAuthTarget,
  type SecretProvider,
} from "./index.ts";

const keyRing = createKeyRing({ active: "k1", keys: { k1: Buffer.alloc(32, 7).toString("base64") } });
const OWNER = { tenantId: "ten_a", principalId: "prn_alice" };
const ROW = { record: "connection", id: "con_1" };
const REDIRECT_URI = "https://gateway.example.com/connections/callback";

/** The stub servers of the current test, closed after it. */
const servers: Server[] = [];

afterEach(async () => {
  for (const server of servers.splice(0)) {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});

/** A request the stub received. */
interface StubRequest {
  readonly method: string;
  readonly path: string;
  readonly headers: IncomingMessage["headers"];
  readonly form: URLSearchParams;
  readonly json: unknown;
}

/** A pending authorization code of the stub. */
interface StubCode {
  readonly challenge: string;
  readonly clientId: string;
  readonly redirectUri: string;
  readonly resource: string | undefined;
}

/** Options that make the stub misbehave or lack features. */
interface StubOptions {
  readonly metadata?: Record<string, unknown>;
  readonly resourceMetadata?: Record<string, unknown>;
  readonly rotate?: boolean;
  readonly answer?: (request: StubRequest) => { status: number; body?: unknown } | undefined;
}

/**
 * Starts a stub OAuth authorization server and protected resource on
 * 127.0.0.1: Protected Resource Metadata for `/mcp`, Authorization Server
 * Metadata, DCR, the token endpoint with PKCE and refresh rotation, and
 * revocation.
 */
async function stubAuthorizationServer(options: StubOptions = {}) {
  const received: StubRequest[] = [];
  const clients = new Map<string, string | undefined>();
  const codes = new Map<string, StubCode>();
  const refreshTokens = new Map<string, string>();
  const revoked = new Set<string>();
  let counter = 0;
  let base = "";
  const server = createServer((request: IncomingMessage, response: ServerResponse) => {
    let text = "";
    request.on("data", (chunk: Buffer) => (text += chunk.toString()));
    request.on("end", () => {
      const path = request.url ?? "";
      const isJson = request.headers["content-type"] === "application/json";
      const entry: StubRequest = {
        method: request.method ?? "",
        path,
        headers: request.headers,
        form: new URLSearchParams(isJson ? "" : text),
        json: isJson ? JSON.parse(text) : undefined,
      };
      received.push(entry);
      const { status, body } = options.answer?.(entry) ?? route(entry);
      response.writeHead(status, { "Content-Type": "application/json" });
      response.end(body === undefined ? "" : JSON.stringify(body));
    });
  });

  /** The stub's normal behaviour. */
  function route(request: StubRequest): { status: number; body?: unknown } {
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
      const method = (request.json as { token_endpoint_auth_method: string }).token_endpoint_auth_method;
      const secret = method === "none" ? undefined : `client-secret-${counter}`;
      clients.set(clientId, secret);
      return {
        status: 201,
        body: { client_id: clientId, client_secret: secret, token_endpoint_auth_method: method },
      };
    }
    if (request.path === "/token" && request.method === "POST") return token(request);
    if (request.path === "/revoke" && request.method === "POST") {
      if (!authenticated(request)) return { status: 401, body: { error: "invalid_client" } };
      revoked.add(request.form.get("token") ?? "");
      return { status: 200 };
    }
    return { status: 404 };
  }

  /** The client id, if the request authenticates a known client. */
  function authenticated(request: StubRequest): string | undefined {
    const basic = request.headers.authorization;
    if (basic !== undefined) {
      const [id, secret] = Buffer.from(basic.replace("Basic ", ""), "base64").toString().split(":");
      return clients.get(decodeURIComponent(id ?? "")) === decodeURIComponent(secret ?? "") ? id : undefined;
    }
    const id = request.form.get("client_id") ?? "";
    if (!clients.has(id)) return undefined;
    return clients.get(id) === (request.form.get("client_secret") ?? undefined) ? id : undefined;
  }

  /** The token endpoint. */
  function token(request: StubRequest): { status: number; body?: unknown } {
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

  /** A new token response. */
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

  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return {
    base,
    received,
    revoked,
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
        resource: url.searchParams.get("resource") ?? undefined,
      });
      return { code, state: url.searchParams.get("state") ?? "", iss: base };
    },
  };
}

/** A client for the stub with the test key ring. */
function oauthClient(overrides: Partial<OAuthConnectionClientConfig> = {}) {
  return createOAuthConnectionClient({ keyRing, ...overrides });
}

/** Discovers the stub, registers a client and connects OWNER; returns everything the product would store. */
async function connect(stub: Awaited<ReturnType<typeof stubAuthorizationServer>>) {
  const oauth = oauthClient();
  const target = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
  const client = await oauth.registerClient({
    target,
    tenantId: OWNER.tenantId,
    redirectUris: [REDIRECT_URI],
    clientName: "Fundus MCP Gateway",
  });
  const { url } = oauth.startAuthorization({ target, client, owner: OWNER, redirectUri: REDIRECT_URI });
  const grant = await oauth.completeAuthorization({
    target,
    client,
    owner: OWNER,
    parameters: stub.authorize(url),
    associatedData: ROW,
  });
  return { oauth, target, client, grant };
}

/** The error a promise rejects with, or a function throws. */
async function errorOf(
  action: () => unknown,
): Promise<{ code?: string; message: string; details?: unknown }> {
  try {
    await action();
  } catch (error) {
    return error as { code?: string; message: string };
  }
  throw new Error("expected an error");
}

describe("discoverOAuthTarget", () => {
  it("finds the authorization server through the resource's well-known metadata", async () => {
    const stub = await stubAuthorizationServer();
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
      issParameterSupported: true,
    });
    expect(stub.received.map((request) => request.path)).toEqual([
      "/.well-known/oauth-protected-resource/mcp",
      "/.well-known/oauth-authorization-server",
    ]);
  });

  it("follows the resource_metadata and scope of a 401 challenge", async () => {
    const stub = await stubAuthorizationServer({
      answer: (request) =>
        request.path === "/meta/prm"
          ? { status: 200, body: { resource: `${stub.base}/mcp`, authorization_servers: [stub.base] } }
          : undefined,
    });
    const target = await oauthClient().discoverOAuthTarget({
      resource: `${stub.base}/mcp`,
      wwwAuthenticate: `Basic realm="x", Bearer error="invalid_token", resource_metadata="${stub.base}/meta/prm", scope="files:read files:write"`,
    });
    expect(target.scopes).toEqual(["files:read", "files:write"]);
    expect(stub.received[0]?.path).toBe("/meta/prm");
  });

  it("takes a configured issuer for a target without resource metadata, without a resource indicator", async () => {
    const stub = await stubAuthorizationServer();
    const target = await oauthClient().discoverOAuthTarget({
      resource: `${stub.base}/mcp`,
      issuer: stub.base,
    });
    expect(target.resource).toBeUndefined();
    expect(target.issuer).toBe(stub.base);
    expect(stub.received.map((request) => request.path)).toEqual(["/.well-known/oauth-authorization-server"]);
  });

  it("falls back to OpenID Connect Discovery", async () => {
    const stub = await stubAuthorizationServer({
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

  it("refuses metadata for another resource or issuer", async () => {
    const otherResource = await stubAuthorizationServer({
      resourceMetadata: { resource: "https://evil.example/mcp" },
    });
    expect(
      await errorOf(() => oauthClient().discoverOAuthTarget({ resource: `${otherResource.base}/mcp` })),
    ).toMatchObject({
      code: "oauth_discovery_failed",
      message: "The resource's metadata names another resource.",
    });
    const otherIssuer = await stubAuthorizationServer({ metadata: { issuer: "https://evil.example" } });
    expect(
      await errorOf(() => oauthClient().discoverOAuthTarget({ resource: `${otherIssuer.base}/mcp` })),
    ).toMatchObject({
      code: "oauth_discovery_failed",
      message: "The authorization server names another issuer.",
    });
  });

  it("refuses an authorization server without S256 PKCE", async () => {
    const stub = await stubAuthorizationServer({ metadata: { code_challenge_methods_supported: ["plain"] } });
    expect(
      await errorOf(() => oauthClient().discoverOAuthTarget({ resource: `${stub.base}/mcp` })),
    ).toMatchObject({
      code: "oauth_target_unsupported",
    });
  });

  it("refuses plain HTTP to other hosts, URLs the product forbids, and endpoints on plain HTTP", async () => {
    expect(
      await errorOf(() => oauthClient().discoverOAuthTarget({ resource: "http://mcp.example.com/mcp" })),
    ).toMatchObject({
      code: "oauth_url_forbidden",
      message: "The resource must use HTTPS.",
    });
    const stub = await stubAuthorizationServer({
      metadata: { token_endpoint: "http://internal.example/token" },
    });
    const forbidding = oauthClient({ isAllowedUrl: (url) => url.port !== new URL(stub.base).port });
    expect(
      await errorOf(() => forbidding.discoverOAuthTarget({ resource: `${stub.base}/mcp` })),
    ).toMatchObject({
      code: "oauth_url_forbidden",
      message: "The resource is not allowed.",
    });
    expect(
      await errorOf(() => oauthClient().discoverOAuthTarget({ resource: `${stub.base}/mcp` })),
    ).toMatchObject({
      code: "oauth_url_forbidden",
      message: "The token endpoint must use HTTPS.",
    });
  });

  it("does not follow redirects", async () => {
    const stub = await stubAuthorizationServer({
      answer: (request) => (request.path.includes("protected-resource") ? { status: 302 } : undefined),
    });
    expect(
      await errorOf(() => oauthClient().discoverOAuthTarget({ resource: `${stub.base}/mcp` })),
    ).toMatchObject({
      code: "oauth_target_unavailable",
    });
  });

  it("reports a target without metadata", async () => {
    const stub = await stubAuthorizationServer({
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
    const stub = await stubAuthorizationServer();
    const oauth = oauthClient();
    const target = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
    const client = await oauth.registerClient({
      target,
      tenantId: "ten_a",
      redirectUris: [REDIRECT_URI],
      clientName: "Fundus MCP Gateway",
    });
    expect(client).toMatchObject({ clientId: "client_1", tokenEndpointAuthMethod: "client_secret_basic" });
    expect(JSON.stringify(client)).not.toContain("client-secret-1");
    expect(stub.received.at(-1)?.json).toEqual({
      client_name: "Fundus MCP Gateway",
      redirect_uris: [REDIRECT_URI],
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: "client_secret_basic",
      scope: "read write",
    });
  });

  it("refuses a target without registration", async () => {
    const stub = await stubAuthorizationServer();
    const oauth = oauthClient();
    const target = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
    const { registrationEndpoint: _, ...withoutRegistration } = target;
    expect(
      await errorOf(() =>
        oauth.registerClient({
          target: withoutRegistration,
          tenantId: "ten_a",
          redirectUris: [REDIRECT_URI],
          clientName: "x",
        }),
      ),
    ).toMatchObject({ code: "oauth_target_unsupported" });
  });
});

describe("authorization code with PKCE", () => {
  it("connects a person and returns tokens only encrypted", async () => {
    const stub = await stubAuthorizationServer();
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
    expect(oauth.readAuthorizationState({ state: request.state, owner: OWNER })).toEqual({
      issuer: stub.base,
      clientId: "client_1",
      context: "con_1",
    });

    const grant = await oauth.completeAuthorization({
      target,
      client,
      owner: OWNER,
      parameters: stub.authorize(request.url),
      associatedData: ROW,
    });
    expect(grant).toMatchObject({ issuer: stub.base, clientId: "client_1", scopes: ["read"] });
    expect(grant.expiresAt?.getTime()).toBeGreaterThan(Date.now() + 3500_000);
    expect(JSON.stringify(grant)).not.toMatch(/access-|refresh-/);
    expect(oauth.accessTokenOf({ grant, owner: OWNER, associatedData: ROW })).toMatch(/^access-/);
    const exchange = stub.received.at(-1);
    expect(exchange?.headers.authorization).toMatch(/^Basic /);
    expect(exchange?.form.get("code_verifier")).toMatch(/^[\w-]{43}$/);
  });

  it("binds the state to the person, tenant, target and lifetime", async () => {
    const stub = await stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    const { state, url } = oauth.startAuthorization({
      target,
      client,
      owner: OWNER,
      redirectUri: REDIRECT_URI,
    });
    for (const owner of [
      { ...OWNER, principalId: "prn_mallory" },
      { ...OWNER, tenantId: "ten_b" },
    ]) {
      expect(await errorOf(() => oauth.readAuthorizationState({ state, owner }))).toMatchObject({
        code: "oauth_state_invalid",
      });
    }
    const parameters = stub.authorize(url);
    expect(
      await errorOf(() =>
        oauth.completeAuthorization({
          target,
          client: { ...client, clientId: "client_other" },
          owner: OWNER,
          parameters,
          associatedData: ROW,
        }),
      ),
    ).toMatchObject({ code: "oauth_state_invalid" });
    expect(
      await errorOf(() => oauth.readAuthorizationState({ state: `${state}x`, owner: OWNER })),
    ).toMatchObject({
      code: "oauth_state_invalid",
    });

    const shortLived = oauthClient({ authorizationTtl: 1 });
    const expiring = shortLived.startAuthorization({
      target,
      client,
      owner: OWNER,
      redirectUri: REDIRECT_URI,
    });
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(
      await errorOf(() => shortLived.readAuthorizationState({ state: expiring.state, owner: OWNER })),
    ).toMatchObject({
      code: "oauth_state_invalid",
      message: "The authorization has expired; start again.",
    });
  });

  it("checks the issuer of the response and reports a denial", async () => {
    const stub = await stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    const { url } = oauth.startAuthorization({ target, client, owner: OWNER, redirectUri: REDIRECT_URI });
    const parameters = stub.authorize(url);
    const complete = (overrides: Record<string, unknown>) =>
      errorOf(() =>
        oauth.completeAuthorization({
          target,
          client,
          owner: OWNER,
          parameters: { ...parameters, ...overrides },
          associatedData: ROW,
        }),
      );
    expect(await complete({ iss: "https://evil.example" })).toMatchObject({ code: "oauth_callback_invalid" });
    expect(await complete({ iss: undefined })).toMatchObject({ code: "oauth_callback_invalid" });
    expect(
      await complete({ code: undefined, error: "access_denied", error_description: "no" }),
    ).toMatchObject({
      code: "oauth_authorization_denied",
      details: { error: "access_denied" },
    });
  });

  it("fails a code exchanged with the wrong verifier, without the target's description", async () => {
    const stub = await stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    const first = oauth.startAuthorization({ target, client, owner: OWNER, redirectUri: REDIRECT_URI });
    const second = oauth.startAuthorization({ target, client, owner: OWNER, redirectUri: REDIRECT_URI });
    const parameters = { ...stub.authorize(first.url), state: second.state };
    const error = await errorOf(() =>
      oauth.completeAuthorization({ target, client, owner: OWNER, parameters, associatedData: ROW }),
    );
    expect(error).toMatchObject({ code: "oauth_grant_invalid", details: { error: "invalid_grant" } });
    expect(JSON.stringify(error) + error.message).not.toContain("leaked description");
  });
});

describe("tokens", () => {
  it("binds the tokens to the person and the connection row", async () => {
    const stub = await stubAuthorizationServer();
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
    const swapped: OAuthGrant = { ...grant, accessToken: grant.refreshToken as string };
    expect(
      await errorOf(() => oauth.accessTokenOf({ grant: swapped, owner: OWNER, associatedData: ROW })),
    ).toMatchObject({
      code: "secret_decryption_failed",
    });
  });

  it("refreshes with rotation and reports the old refresh token as an invalid grant", async () => {
    const stub = await stubAuthorizationServer();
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
    const stub = await stubAuthorizationServer({ rotate: false });
    const { oauth, target, client, grant } = await connect(stub);
    const refreshed = await oauth.refreshGrant({ target, client, grant, owner: OWNER, associatedData: ROW });
    expect(refreshed.refreshToken).toBe(grant.refreshToken);
    expect(refreshed.accessToken).not.toBe(grant.accessToken);
  });

  it("revokes the grant at the target, after which refresh fails", async () => {
    const stub = await stubAuthorizationServer({ rotate: false });
    const { oauth, target, client, grant } = await connect(stub);
    expect(await oauth.revokeGrant({ target, client, grant, owner: OWNER, associatedData: ROW })).toEqual({
      revoked: true,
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
    ).toEqual({ revoked: false });
  });

  it("refuses a grant used with another client", async () => {
    const stub = await stubAuthorizationServer();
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
  it("resolves the client secret reference for the tenant", async () => {
    const stub = await stubAuthorizationServer();
    stub.preRegister("gateway", "pre-registered-secret");
    const resolved: string[] = [];
    const provider: SecretProvider<"vault"> = {
      scheme: "vault",
      resolve: (reference, { tenantId }) => {
        resolved.push(`${tenantId}:${reference.path}`);
        return Promise.resolve({ value: "pre-registered-secret" });
      },
    };
    const oauth = oauthClient({ secretResolver: createSecretResolver([provider]) });
    const target: OAuthTarget = await oauth.discoverOAuthTarget({ resource: `${stub.base}/mcp` });
    const client: OAuthClientCredentials = {
      clientId: "gateway",
      tokenEndpointAuthMethod: "client_secret_post",
      clientSecret: { reference: "vault://secret/oauth/jira#client_secret" },
    };
    const { url } = oauth.startAuthorization({ target, client, owner: OWNER, redirectUri: REDIRECT_URI });
    const grant = await oauth.completeAuthorization({
      target,
      client,
      owner: OWNER,
      parameters: stub.authorize(url),
      associatedData: ROW,
    });
    expect(grant.clientId).toBe("gateway");
    expect(resolved).toEqual(["ten_a:oauth/jira"]);
    expect(stub.received.at(-1)?.form.get("client_secret")).toBe("pre-registered-secret");
  });

  it("does not use a registered client's secret for another tenant", async () => {
    const stub = await stubAuthorizationServer();
    const { oauth, target, client } = await connect(stub);
    const owner = { tenantId: "ten_b", principalId: "prn_bob" };
    const { url } = oauth.startAuthorization({ target, client, owner, redirectUri: REDIRECT_URI });
    expect(
      await errorOf(() =>
        oauth.completeAuthorization({
          target,
          client,
          owner,
          parameters: stub.authorize(url),
          associatedData: ROW,
        }),
      ),
    ).toMatchObject({ code: "secret_decryption_failed" });
  });
});
