import { randomBytes } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { attempt, createUuidV7, type IEventEnvelope, type IResult } from "@fundusstack/platform-sdk/core";
import {
  type IApiError,
  createPlatformClient,
  createRequireFeature,
  createServiceCredentials,
  handleDeletionEvent,
  type IPlatformClient,
} from "@fundusstack/platform-sdk";
import { createPlatformJwtVerifier, type IPlatformJwtClaims } from "@fundusstack/server-sdk/http";
import postgres, { type TransactionSql } from "postgres";
import { enqueueSampleEvent } from "./enqueueSampleEvent.ts";
import { isSignedDelivery } from "./isSignedDelivery.ts";
import type { SampleAnswer } from "./interfaces/SampleAnswer.ts";
import type { SampleProduct } from "./interfaces/SampleProduct.ts";
import type { SampleProductInput } from "./interfaces/SampleProductInput.ts";
import type { SampleRequest } from "./interfaces/SampleRequest.ts";
import { sampleDemoFeatures, sampleManifest } from "./sampleManifest.ts";
import { sampleOpenApiDocument } from "./sampleOpenApiDocument.ts";
import { sampleWebhookSecret } from "./sampleWebhookSecret.ts";

/** Matches `Authorization: Bearer <token>`. */
const BEARER_PATTERN = /^Bearer\s+(\S+)$/iu;

/** A W3C `traceparent`; the first group is the trace id. */
const TRACEPARENT_PATTERN = /^00-([0-9a-f]{32})-[0-9a-f]{16}-[0-9a-f]{2}$/u;

/** Matches the route of one notebook. */
const NOTEBOOK_PATTERN = /^(GET|DELETE) \/notebooks\/([^/]+)$/u;

/** The events after which the product deletes data; it keeps no receipt of them, which would be data of the tenant. */
const DELETION_EVENTS: ReadonlySet<string> = new Set([
  "platform.tenant.purge_due",
  "platform.product.purge_due",
]);

/** Refuses the features of the product that are off in demos. */
const requireFeature = createRequireFeature(sampleDemoFeatures);

/** The answer to a missing resource. */
const NOT_FOUND: SampleAnswer = { status: 404, body: { errors: [{ status: "404", code: "not_found" }] } };

/** The answer to a request without valid credentials. */
const UNAUTHENTICATED: SampleAnswer = {
  status: 401,
  body: { errors: [{ status: "401", code: "unauthenticated" }] },
};

/**
 * Starts the sample product `notes` on 127.0.0.1, written the way a
 * product uses the platform: it verifies the product JWT with
 * `createPlatformJwtVerifier` (the platform URL is the issuer of every tenant), calls
 * the platform with `@fundusstack/platform-sdk` for the caller (the JWT it
 * received, exchanged for one of the platform) or for itself, keeps its notebooks in
 * PostgreSQL under row-level security as the application role, and writes
 * an event to its outbox with every change. It delivers the event to the
 * platform right away, where a product's outbox dispatcher would, so the
 * features see it. Public: `/_openapi.json`, `/.well-known/fundus-manifest`,
 * health, version and the Standard Webhooks endpoint `POST
 * /webhooks/platform`; with a product JWT: `GET /me`, `POST /notebooks`,
 * `GET /notebooks`, `GET` and `DELETE /notebooks/{id}`,
 * `GET /admin/stats` and `POST /imports`, a feature that is off in demos.
 */
export async function startSampleProduct(input: SampleProductInput): Promise<SampleProduct> {
  const sql = postgres(input.databaseUrl, { max: 4, onnotice: () => {} });
  const verify = createPlatformJwtVerifier({
    // The fake platform signs every organisation as one issuer, its own address.
    issuers: { issuerOf: () => new URL("/", input.platformUrl).href },
    platformUrl: input.platformUrl,
    audience: sampleManifest.slug,
  });
  const credentials = createServiceCredentials({
    platformUrl: input.platformUrl,
    serviceSlug: sampleManifest.slug,
    authentication: { clientSecret: input.clientSecret },
  });

  /** A platform client with the product credential of a tenant. */
  const asProduct = (tenantId: string): IPlatformClient =>
    createPlatformClient({ platformUrl: input.platformUrl, transport: credentials.forTenant(tenantId) });

  /** Runs work in a transaction of one tenant, under row-level security. */
  const inTenant = <T>(tenantId: string, work: (transaction: TransactionSql) => Promise<T>): Promise<T> =>
    sql.begin(async (transaction) => {
      await transaction`select set_config('app.tenant_id', ${tenantId}, true)`;
      return work(transaction);
    }) as Promise<T>;

  /** Answers a request that needs no credentials, or `undefined` when it needs them. */
  const answerPublic = async (request: SampleRequest): Promise<SampleAnswer | undefined> => {
    if (request.route === "GET /_openapi.json") return { status: 200, body: sampleOpenApiDocument };
    if (request.route === "GET /.well-known/fundus-manifest") return { status: 200, body: sampleManifest };
    if (request.route === "GET /health/live") return { status: 200, body: health("live", "pass") };
    if (request.route === "GET /health/ready") {
      const ready = await sql`select 1`.then(
        () => true,
        () => false,
      );
      return { status: ready ? 200 : 503, body: health("ready", ready ? "pass" : "fail") };
    }
    if (request.route === "GET /version") {
      const attributes = { name: "notes", version: "1.0.0" };
      return { status: 200, body: { data: { type: "versions", id: "notes", attributes } } };
    }
    if (request.route === "POST /webhooks/platform") return receiveWebhook(request);
    return undefined;
  };

  /** Deletes everything the product holds of a tenant; safe to run again. */
  const deleteTenantData = (tenantId: string) =>
    attempt(() =>
      inTenant(tenantId, async (transaction) => {
        // Pages go with their notebooks.
        await transaction`delete from notes.notes_notebook where tenant_id = ${tenantId}`;
        await transaction`delete from notes.notes_received_webhook where tenant_id = ${tenantId}`;
        await transaction`delete from notes.notes_outbox where tenant_id = ${tenantId}`;
      }),
    );

  /**
   * Records a signed platform event once per `webhook-id` and deletes a
   * tenant's data when the event asks for it; refuses anything unsigned.
   */
  const receiveWebhook = async (request: SampleRequest): Promise<SampleAnswer> => {
    const headers = Object.fromEntries(
      Object.entries(request.headers).map(([name, value]) => [name, Array.isArray(value) ? value[0] : value]),
    );
    if (!isSignedDelivery({ secret: sampleWebhookSecret, headers, body: request.body })) {
      return UNAUTHENTICATED;
    }
    const event = JSON.parse(request.body) as IEventEnvelope;
    const deletion = await handleDeletionEvent({
      event,
      platformUrl: input.platformUrl,
      serviceSlug: sampleManifest.slug,
      credentials,
      deleteData: deleteTenantData,
    });
    if (!deletion.isOk) return { status: 503, body: undefined };
    if (DELETION_EVENTS.has(event.type)) return { status: 204, body: undefined };
    await inTenant(
      event.tenantId,
      (transaction) =>
        transaction`
        insert into notes.notes_received_webhook (tenant_id, id)
        values (${event.tenantId}, ${headers["webhook-id"] ?? event.id}) on conflict do nothing`,
    );
    return { status: 204, body: undefined };
  };

  /** Answers one request of a verified caller. */
  const answer = async (
    request: SampleRequest,
    jwt: string,
    claims: IPlatformJwtClaims & { readonly tenantId: string },
  ): Promise<SampleAnswer> => {
    const { route } = request;
    const actor = actorOf(claims);
    if (route === "GET /me") {
      return { status: 200, body: { data: { type: "principals", id: claims.sub, attributes: claims } } };
    }
    if (route === "POST /notebooks") {
      const id = createUuidV7();
      const event = await inTenant(claims.tenantId, async (transaction) => {
        await transaction`
          insert into notes.notes_notebook (tenant_id, id, owner_id) values (${claims.tenantId}, ${id}, ${claims.sub})`;
        return enqueueSampleEvent(transaction, {
          type: "notes.notebook.created",
          tenantId: claims.tenantId,
          actor,
          data: { notebookId: id },
        });
      });
      const platform = asProduct(claims.tenantId);
      valueOf(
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
                subject: `${actor.type}:${actor.id}`,
              },
            },
          ],
        }),
      );
      valueOf(await platform.events.publish({ ...event, actor }));
      return { status: 201, body: { data: { type: "notebooks", id } } };
    }
    if (route === "GET /notebooks") {
      const caller = createPlatformClient({
        platformUrl: input.platformUrl,
        transport: credentials.exchange(jwt),
      });
      const ids: string[] = [];
      for await (const id of caller.authz.listResources({ type: "notes/notebook", permission: "view" }))
        ids.push(valueOf(id));
      return { status: 200, body: { data: ids.map((id) => ({ type: "notebooks", id })) } };
    }
    const notebook = NOTEBOOK_PATTERN.exec(route);
    if (notebook !== null) {
      const [, method, id = ""] = notebook;
      return method === "GET" ? readNotebook(claims, id) : deleteNotebook(claims, id);
    }
    if (route === "GET /admin/stats") {
      const caller = createPlatformClient({
        platformUrl: input.platformUrl,
        transport: credentials.exchange(jwt),
      });
      const allowed = valueOf(
        await caller.authz.check({
          resource: `tenant:${claims.tenantId}`,
          permission: "notes_manage",
        }),
      );
      return allowed
        ? { status: 200, body: { data: { type: "stats", id: claims.tenantId } } }
        : { status: 403, body: { errors: [{ status: "403", code: "permission_missing" }] } };
    }
    if (route === "POST /imports") return importFiles(jwt, claims);
    return NOT_FOUND;
  };

  /** Imports files for a caller who may manage notes, unless the organisation is a demo. */
  const importFiles = async (
    jwt: string,
    claims: IPlatformJwtClaims & { readonly tenantId: string },
  ): Promise<SampleAnswer> => {
    const caller = createPlatformClient({
      platformUrl: input.platformUrl,
      transport: credentials.exchange(jwt),
    });
    const isAllowed = valueOf(
      await caller.authz.check({ resource: `tenant:${claims.tenantId}`, permission: "notes_manage" }),
    );
    if (!isAllowed) {
      return { status: 403, body: { errors: [{ status: "403", code: "permission_missing" }] } };
    }
    const available = await requireFeature(caller, "import_files");
    if (!available.isOk) {
      const { status, code, detail } = available.error;
      return { status, body: { errors: [{ status: String(status), code, detail }] } };
    }
    return { status: 201, body: { data: { type: "imports", id: createUuidV7() } } };
  };

  /** One notebook of the caller's tenant, loaded with the tenant filter. */
  const readNotebook = async (
    claims: IPlatformJwtClaims & { readonly tenantId: string },
    id: string,
  ): Promise<SampleAnswer> => {
    const [row] = await inTenant(
      claims.tenantId,
      (transaction) =>
        transaction<{ id: string }[]>`
          select id from notes.notes_notebook where tenant_id = ${claims.tenantId} and id = ${id}`,
    );
    return row === undefined ? NOT_FOUND : { status: 200, body: { data: { type: "notebooks", id } } };
  };

  /** Deletes a notebook of the caller's tenant and writes `notes.notebook.deleted` with it. */
  const deleteNotebook = async (
    claims: IPlatformJwtClaims & { readonly tenantId: string },
    id: string,
  ): Promise<SampleAnswer> => {
    const deleted = await inTenant(claims.tenantId, async (transaction) => {
      const rows = await transaction`
        delete from notes.notes_notebook where tenant_id = ${claims.tenantId} and id = ${id} returning id`;
      if (rows.length === 0) return false;
      await enqueueSampleEvent(transaction, {
        type: "notes.notebook.deleted",
        tenantId: claims.tenantId,
        actor: actorOf(claims),
        data: { notebookId: id },
      });
      return true;
    });
    return deleted ? { status: 204, body: undefined } : NOT_FOUND;
  };

  const server = createServer((request, response) => {
    void handle(request, response).catch((error: unknown) => {
      send(response, {
        status: 500,
        body: { errors: [{ status: "500", code: "internal", detail: String(error) }] },
      });
    });
  });

  /**
   * Continues the caller's trace in `traceresponse`, names the connection
   * the request came over in `x-sample-connection` (its client port),
   * answers public routes, else verifies the caller's product JWT, then
   * answers.
   */
  const handle = async (incoming: IncomingMessage, response: ServerResponse): Promise<void> => {
    const chunks: Buffer[] = [];
    for await (const chunk of incoming) chunks.push(chunk as Buffer);
    const request: SampleRequest = {
      route: `${incoming.method} ${incoming.url?.split("?")[0]}`,
      headers: incoming.headers,
      body: Buffer.concat(chunks).toString("utf8"),
    };
    const traceId =
      TRACEPARENT_PATTERN.exec(String(incoming.headers.traceparent ?? ""))?.[1] ??
      randomBytes(16).toString("hex");
    response.setHeader("traceresponse", `00-${traceId}-${randomBytes(8).toString("hex")}-01`);
    response.setHeader("x-sample-connection", String(incoming.socket.remotePort));
    const publicAnswer = await answerPublic(request);
    if (publicAnswer !== undefined) {
      send(response, publicAnswer);
      return;
    }
    const jwt = BEARER_PATTERN.exec(incoming.headers.authorization ?? "")?.[1];
    const verification = jwt === undefined ? undefined : await verify(jwt);
    const claims = verification?.status === "valid" ? verification.claims : undefined;
    if (jwt === undefined || claims?.tenantId === undefined) {
      send(response, UNAUTHENTICATED);
      return;
    }
    send(response, await answer(request, jwt, { ...claims, tenantId: claims.tenantId }));
  };

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}`,
    port,
    stop: async () => {
      server.closeAllConnections();
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
      await sql.end();
    },
  };
}

/**
 * The caller as the actor of an event and as a SpiceDB subject. A service
 * account calling for itself is its own OAuth client (`client_id` is `sub`).
 */
function actorOf(claims: IPlatformJwtClaims): {
  readonly type: "user" | "service_account";
  readonly id: string;
} {
  return { type: claims.client_id === claims.sub ? "service_account" : "user", id: claims.sub };
}

/** Writes an answer: JSON:API, JSON for version and the document, health JSON for health. */
function send(response: ServerResponse, answer: SampleAnswer): void {
  if (answer.body === undefined) {
    response.writeHead(answer.status).end();
    return;
  }
  const body = answer.body as {
    readonly status?: unknown;
    readonly data?: unknown;
    readonly errors?: unknown;
  };
  const contentType =
    body.data !== undefined || body.errors !== undefined
      ? "application/vnd.api+json"
      : typeof body.status === "string"
        ? "application/health+json"
        : "application/json";
  response.writeHead(answer.status, { "content-type": contentType }).end(JSON.stringify(answer.body));
}

/** The value of a call of the platform SDK; its error fails the request, as a thrown error did before. */
function valueOf<TValue>(result: IResult<TValue, IApiError>): TValue {
  if (!result.isOk) throw new Error(result.error.detail);
  return result.value;
}

/** A health document of the sample product. */
function health(id: string, status: string): unknown {
  return { data: { type: "health-checks", id, attributes: { status } } };
}
