import type { SentRequest } from "@fundusstack/testing";
import { readFileSync } from "node:fs";
import { createServer, type ServerResponse } from "node:http";
import { closeServer } from "./closeServer.ts";
import type { StubPlatform } from "./interfaces/StubPlatform.ts";
import { listen } from "./listen.ts";
import { readIncomingRequest } from "./readIncomingRequest.ts";

/** The committed OpenAPI document, the one the platform serves. */
const openApiDocument = readFileSync(new URL("../../openapi/v1.json", import.meta.url), "utf8");

/** The session IDs and tokens the stub knows: they start like this and end with the scenario's id. */
const KNOWN_CREDENTIAL = /^(?:__Host-fundus_session=user-|Bearer fcat_)(?!unknown)/u;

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
 * the platform's OpenAPI document, answers the gateway's exchange with a JWT
 * of its own and `200` to every other request, and records what it receives.
 */
export async function startStubPlatform(): Promise<StubPlatform> {
  const requests: SentRequest[] = [];
  const exchanges: SentRequest[] = [];
  const issued: string[] = [];
  const server = createServer((incoming, response) => {
    void (async () => {
      const request = await readIncomingRequest(incoming);
      const ok = { status: 200, body: "{}" };
      if (request.path.startsWith("/health/")) return answer(response, ok);
      if (request.path === "/.well-known/fundus-openapi/v1") {
        return answer(response, { status: 200, body: openApiDocument });
      }
      const asked =
        request.headers["x-fundus-lookup"] === "exchange" && request.headers["x-fundus-admission"] === "1";
      if (!asked) {
        requests.push(request);
        return answer(response, ok);
      }
      exchanges.push(request);
      const credential = request.headers["cookie"] ?? request.headers["authorization"] ?? "";
      if (!KNOWN_CREDENTIAL.test(credential)) return answer(response, { status: 401, body: "{}" });
      const token = jwtOf(issued.length);
      issued.push(token);
      return answer(response, { status: 200, body: JSON.stringify({ token, expiresIn: 60 }) });
    })();
  });
  const url = await listen(server);
  return { url, requests, exchanges, issued, close: () => closeServer(server) };
}
