import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { createId } from "@funduslabs/core";
import {
  createPlatformClient,
  createProductCredentials,
  forwardedJwt,
  type PlatformClient,
} from "@funduslabs/platform-sdk";
import { createPlatformJwtVerifier, type PlatformJwtClaims } from "@funduslabs/server";
import type { SampleAnswer } from "./interfaces/SampleAnswer.ts";
import type { SampleProduct } from "./interfaces/SampleProduct.ts";
import type { SampleProductInput } from "./interfaces/SampleProductInput.ts";
import { sampleManifest } from "./sampleManifest.ts";

/** Matches `Authorization: Bearer <token>`. */
const BEARER_PATTERN = /^Bearer\s+(\S+)$/iu;

/**
 * Starts the sample product `notes` on 127.0.0.1, written the way a
 * product uses the platform: it verifies the product JWT with
 * `createPlatformJwtVerifier` (`single` mode on the platform URL), calls
 * the platform with `@funduslabs/platform-sdk` on behalf of the caller
 * (`forwardedJwt`) or with its product credential, writes relationships
 * and delivers an event when a notebook is created. Operations:
 * `GET /me` (the verified claims), `POST /notebooks`, `GET /notebooks`
 * (those the caller may view), `GET /license` and `GET /admin/stats`.
 */
export async function startSampleProduct(input: SampleProductInput): Promise<SampleProduct> {
  const verify = createPlatformJwtVerifier({
    issuers: { mode: "single", baseUrl: input.platformUrl },
    audience: sampleManifest.id,
  });
  const credentials = createProductCredentials({
    platformUrl: input.platformUrl,
    productSlug: sampleManifest.id,
    clientSecret: input.clientSecret,
  });

  /** A platform client with the product credential of a tenant. */
  const asProduct = (tenantId: string): PlatformClient =>
    createPlatformClient({ platformUrl: input.platformUrl, transport: credentials.forTenant(tenantId) });

  /** Answers one request of a verified caller. */
  const answer = async (
    request: IncomingMessage,
    jwt: string,
    claims: PlatformJwtClaims,
  ): Promise<SampleAnswer> => {
    const route = `${request.method} ${request.url?.split("?")[0]}`;
    if (route === "GET /me") {
      return { status: 200, body: { data: { type: "principals", id: claims.sub, attributes: claims } } };
    }
    if (route === "POST /notebooks") {
      const id = createId("nbk");
      const platform = asProduct(claims.tenantId);
      await platform.authz.updateRelationships({
        updates: [
          {
            operation: "create",
            relationship: {
              resource: `notes/notebook:${id}`,
              relation: "tenant",
              subject: `tenant:${claims.tenantId}`,
            },
          },
          {
            operation: "create",
            relationship: {
              resource: `notes/notebook:${id}`,
              relation: "owner",
              subject: `${claims.principalType}:${claims.sub}`,
            },
          },
        ],
      });
      await platform.events.publish({
        id: createId("evt"),
        type: "notes.notebook.created",
        source: "fundus-notes",
        tenantId: claims.tenantId,
        actor: { type: claims.principalType, id: claims.sub },
        occurredAt: new Date().toISOString(),
        data: { notebookId: id },
      });
      return { status: 201, body: { data: { type: "notebooks", id } } };
    }
    if (route === "GET /notebooks") {
      const caller = createPlatformClient({ platformUrl: input.platformUrl, transport: forwardedJwt(jwt) });
      const ids: string[] = [];
      for await (const id of caller.authz.listResources({ type: "notes/notebook", permission: "view" }))
        ids.push(id);
      return { status: 200, body: { data: ids.map((id) => ({ type: "notebooks", id })) } };
    }
    if (route === "GET /license") {
      const licenses = [];
      for await (const license of asProduct(claims.tenantId).licenses.list({
        filter: { product: ["notes"] },
      })) {
        licenses.push({ type: "licenses", id: license.id, attributes: { status: license.status } });
      }
      return { status: 200, body: { data: licenses } };
    }
    if (route === "GET /admin/stats")
      return { status: 200, body: { data: { type: "stats", id: claims.tenantId } } };
    return { status: 404, body: { errors: [{ status: "404", code: "not_found" }] } };
  };

  const server = createServer((request, response) => {
    void handle(request, response).catch((error: unknown) => {
      send(response, {
        status: 500,
        body: { errors: [{ status: "500", code: "internal", detail: String(error) }] },
      });
    });
  });

  /** Verifies the caller's product JWT, then answers. */
  const handle = async (request: IncomingMessage, response: ServerResponse): Promise<void> => {
    await new Promise((resolve) => request.resume().once("end", resolve));
    const jwt = BEARER_PATTERN.exec(request.headers.authorization ?? "")?.[1];
    const verification = jwt === undefined ? undefined : await verify(jwt);
    if (jwt === undefined || verification?.status !== "valid") {
      send(response, { status: 401, body: { errors: [{ status: "401", code: "unauthenticated" }] } });
      return;
    }
    send(response, await answer(request, jwt, verification.claims));
  };

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}`,
    stop: async () => {
      server.closeAllConnections();
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
    },
  };
}

/** Writes an answer as JSON:API. */
function send(response: ServerResponse, answer: SampleAnswer): void {
  response
    .writeHead(answer.status, { "content-type": "application/vnd.api+json" })
    .end(JSON.stringify(answer.body));
}
