import { formatExchange } from "@fundusstack/testing-sdk/steps";
import type { IHttpExchange } from "@fundusstack/testing-sdk/steps";
import { createTestClient } from "../createTestClient.ts";
import { sendClientRequest } from "../http/sendClientRequest.ts";
import type { FlowRequest } from "../interfaces/FlowRequest.ts";
import type { AuthorizationFlowInput } from "../interfaces/AuthorizationFlowInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";
import { createPkceVerifier } from "./createPkceVerifier.ts";
import { pkceChallengeOf } from "./pkceChallengeOf.ts";

/**
 * Runs the authorization code flow with PKCE for a signed-in user and an
 * application (a confidential one authenticates with HTTP Basic), as a browser and a client would: authorize, the
 * consent screen's decision when asked, and the code exchange. Remembers
 * `{<application>.accessToken}`, `{<application>.refreshToken}` and
 * `{<application>.idToken}` (with `openid`), and makes the application a
 * principal that sends the access token.
 */
export async function authorizeThroughApi(
  world: PlatformWorld,
  input: AuthorizationFlowInput,
): Promise<void> {
  const user = requirePrincipal(world, input.principal);
  const tenant = requireTenant(world, input.tenant);
  const clientId = world.values.get(`${input.application}.clientId`) ?? "";
  const redirectUri = world.values.get(`${input.application}.redirectUri`) ?? "";
  const verifier = createPkceVerifier();
  const send = async (request: FlowRequest): Promise<IHttpExchange> => {
    const exchange = await sendClientRequest({
      port: world.environment.service.port,
      client: request.client ?? user.client,
      request: {
        method: request.method,
        host: tenant.host,
        path: request.path,
        headers: request.headers ?? {},
        ...(request.body === undefined ? {} : { body: request.body }),
      },
    });
    if (exchange.response.status >= 400)
      throw new Error(`The authorization failed:\n${formatExchange(exchange)}`);
    return exchange;
  };
  const query = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: redirectUri,
    code_challenge: pkceChallengeOf(verifier),
    code_challenge_method: "S256",
    state: "flow",
    scope: input.scope,
    nonce: "flow-nonce",
    ...(input.product === undefined ? {} : { resource: `http://${tenant.host}/api/${input.product}/mcp` }),
  });
  const authorized = await send({ method: "GET", path: `/api/platform/v1/auth/oauth/authorize?${query}` });
  let location = new URL(authorized.response.headers["location"] ?? "");
  const authorizationId = location.searchParams.get("authorization");
  if (authorizationId !== null) {
    const decided = await send({
      method: "POST",
      path: `/api/platform/v1/auth/authorizations/${authorizationId}/decide`,
      headers: { "content-type": "application/vnd.api+json" },
      body: JSON.stringify({ data: { type: "authorization-decisions", attributes: { isApproved: true } } }),
    });
    location = new URL(
      (decided.response.json as { readonly meta: { readonly redirectUri: string } }).meta.redirectUri,
    );
  }
  const code = location.searchParams.get("code") ?? "";
  const basic = world.values.get(`${input.application}.basic`);
  const tokens = await send({
    method: "POST",
    path: "/api/platform/v1/auth/oauth/token",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      ...(basic === undefined ? {} : { authorization: `Basic ${basic}` }),
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: clientId,
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    }).toString(),
    client: createTestClient(),
  });
  const body = tokens.response.json as {
    readonly access_token: string;
    readonly refresh_token: string;
    readonly id_token?: string;
  };
  world.values.set(`${input.application}.accessToken`, body.access_token);
  world.values.set(`${input.application}.refreshToken`, body.refresh_token);
  if (body.id_token !== undefined) world.values.set(`${input.application}.idToken`, body.id_token);
  world.principals.set(input.application, {
    alias: input.application,
    email: "",
    headers: { authorization: `Bearer ${body.access_token}` },
    client: createTestClient(),
  });
}
