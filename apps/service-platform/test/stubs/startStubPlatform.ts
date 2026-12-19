import type { ISentRequest } from "@fundusstack/testing";
import { readFileSync } from "node:fs";
import { createServer, type ServerResponse } from "node:http";
import { closeServer } from "./closeServer.ts";
import type { StubPlatform } from "./interfaces/StubPlatform.ts";
import { listen } from "./listen.ts";
import { readIncomingRequest } from "./readIncomingRequest.ts";

/** The committed OpenAPI document, the one the platform serves. */
const openApiDocument = readFileSync(new URL("../../openapi/v1.json", import.meta.url), "utf8");

/** The session IDs and tokens the stub knows: they start like this and end with the scenario's id. */
const KNOWN_CREDENTIAL = /^(?:user-|fcat_)(?!unknown)/u;

/** Where the gateway exchanges a credential. */
const TOKEN_PATH = "/api/platform/v1/auth/oauth/token";

/** The host the stub takes for the operator address; every other host is the address of its one tenant. */
export const STUB_OPERATOR_HOST = "operator.stub.test";

/** One base64url part of a compact JWT. */
function partOf(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

/** Answers with a JSON body. */
function answer(response: ServerResponse, input: { readonly status: number; readonly body: string }): void {
  response.writeHead(input.status, { "content-type": "application/json" }).end(input.body);
}

/** A compact JWT the gateway can read the claims of, with a different one for every exchange. */
function jwtOf(number: number): string {
  const claims = { sub: "stub-user", tenantId: "stub", jti: String(number) };
  return `${partOf({ alg: "RS256", typ: "at+jwt" })}.${partOf(claims)}.stub`;
}

/**
 * Starts a server that stands in for `service-platform`: it is ready, serves
 * the platform's OpenAPI document, answers the gateway's lookup of the
 * address (`STUB_OPERATOR_HOST` is the operator address, every other host the
 * address of the active tenant `stub`), answers the gateway's token exchange
 * (`client_id` `service-gateway`) with a JWT of its own and `200` to every
 * other request, and records what it receives.
 */
export async function startStubPlatform(): Promise<StubPlatform> {
  const requests: ISentRequest[] = [];
  const exchanges: ISentRequest[] = [];
  const issued: string[] = [];
  const server = createServer((incoming, response) => {
    void (async () => {
      const request = await readIncomingRequest(incoming);
      const ok = { status: 200, body: "{}" };
      if (request.path.startsWith("/api/platform/v1/health/")) return answer(response, ok);
      if (request.headers["x-fundus-lookup"] === "address" && request.headers["x-fundus-admission"] === "1") {
        const isOperator = (request.headers["host"] ?? "").split(":")[0] === STUB_OPERATOR_HOST;
        const address = isOperator
          ? { address: "operator" }
          : { address: "tenant", tenantId: "stub", isSuspended: false };
        return answer(response, { status: 200, body: JSON.stringify(address) });
      }
      if (request.path === "/.well-known/fundus-openapi/v1") {
        // The gateway reads it without a client address; a client's request it forwards carries one.
        if (request.headers["x-forwarded-for"] !== undefined) requests.push(request);
        return answer(response, { status: 200, body: openApiDocument });
      }
      const form = new URLSearchParams(request.body ?? "");
      const asked =
        request.method === "POST" &&
        request.path === TOKEN_PATH &&
        form.get("grant_type") === "urn:ietf:params:oauth:grant-type:token-exchange" &&
        form.get("client_id") === "service-gateway" &&
        form.get("audience") === "platform";
      if (!asked) {
        requests.push(request);
        return answer(response, ok);
      }
      exchanges.push(request);
      if (!KNOWN_CREDENTIAL.test(form.get("subject_token") ?? "")) {
        return answer(response, { status: 400, body: JSON.stringify({ error: "invalid_grant" }) });
      }
      const token = jwtOf(issued.length);
      issued.push(token);
      const exchanged = { access_token: token, token_type: "Bearer", expires_in: 60 };
      return answer(response, { status: 200, body: JSON.stringify(exchanged) });
    })();
  });
  const url = await listen(server);
  return { url, requests, exchanges, issued, close: () => closeServer(server) };
}
