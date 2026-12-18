import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import {
  composeSchema,
  deleteRelationships,
  schemaFragmentProblemOf,
  spiceDbPermissionNameOf,
  writeRelationships,
  writeSchema,
  type Relationship,
} from "@fundusstack/authz";
import { createUuidV7, type IResult } from "@fundusstack/core";
import { namespaceOf, validateManifest } from "@fundusstack/manifest";
import { startSpiceDb } from "../containers/startSpiceDb.ts";
import type { FakePlatform } from "./interfaces/FakePlatform.ts";
import type { FakePlatformInput } from "./interfaces/FakePlatformInput.ts";
import type { FakePlatformState } from "./interfaces/FakePlatformState.ts";
import type { FakePrincipal } from "./interfaces/FakePrincipal.ts";
import type { IssuedToken } from "./interfaces/IssuedToken.ts";
import { fragmentDefinitionsOf } from "./mappers/fragmentDefinitionsOf.ts";
import { hasEnabledProduct } from "./mappers/hasEnabledProduct.ts";
import { createFakeSigner } from "./services/createFakeSigner.ts";
import { fakeTenantRelationships } from "./services/fakeTenantRelationships.ts";
import { mintProductJwt } from "./services/mintProductJwt.ts";
import { platformPermissions } from "./services/platformPermissions.ts";
import { routeFakeRequest } from "./services/routeFakeRequest.ts";

/** Most updates of one SpiceDB write. */
const WRITE_BATCH_SIZE = 1000;

/** The definitions of the base schema, whose relationships `reset` deletes. */
const BASE_DEFINITIONS = ["tenant", "role", "user", "service_account", "team", "product"];

/**
 * Starts the fake platform for one product's black-box tests (ADR G-0013
 * §3): an HTTP server on 127.0.0.1 that plays the platform as the product
 * sees it, with one issuer for every tenant, backed by a real SpiceDB with the base
 * schema and the product's fragment. It serves the JWKS, the client
 * credentials and token exchange grants of the product, the authorisation API
 * (`/authz/*`), `POST /events` (recorded for assertions), the deletion
 * confirmations (`startDeletion`),
 * and the proxy for `/api/<slug>/…`, which answers `404` for an
 * organisation that has not enabled the product, checks permissions and
 * forwards to the product with a fresh product JWT. The manifest must be valid and its fragment follow ADR
 * G-0011 §7.2, as the platform demands.
 */
export async function startFakePlatform(input: FakePlatformInput): Promise<FakePlatform> {
  const validated = validateManifest(input.manifest);
  if (!validated.isOk) throw validated.error;
  const manifest = validated.value;
  const namespace = namespaceOf(manifest.slug);
  const problem = schemaFragmentProblemOf({ namespace, fragment: manifest.schema });
  if (problem !== undefined)
    throw new Error(`The SpiceDB fragment of ${manifest.slug} is invalid: ${problem}`);
  const ownSpiceDb = input.spiceDb === undefined ? await startSpiceDb() : undefined;
  const spiceDb = input.spiceDb ?? ownSpiceDb?.endpoint;
  if (spiceDb === undefined) throw new Error("No SpiceDB.");
  const state: FakePlatformState = {
    spiceDb,
    manifest,
    namespace,
    clientSecret: input.clientSecret,
    issuer: "",
    productUrl: input.productUrl,
    signer: await createFakeSigner(() => state.issuer),
    tenants: new Map(),
    principals: new Map(),
    tokens: new Map(),
    idempotentWrites: new Map(),
    writeQueue: { tail: Promise.resolve() },
    events: [],
  };
  valueOf(
    await writeSchema(
      state,
      composeSchema({
        permissions: [
          ...platformPermissions.map((id) => ({ id, namespace: "platform" })),
          ...["use", ...manifest.permissions.map((permission) => permission.name)].map((name) => ({
            id: `${manifest.slug}.${name}`,
            namespace: manifest.slug,
          })),
        ],
        products: [{ namespace, fragment: manifest.schema }],
      }),
    ),
  );
  const product = { type: "product", id: manifest.slug };
  /** Every user and service account is a principal of the product, reached while the product is enabled for the organisation. */
  const productPrincipals: Relationship[] = ["user", "service_account"].map((type) => ({
    resource: product,
    relation: "principal",
    subject: { type, id: "*" },
  }));
  const server = createServer((request, response) => {
    void routeFakeRequest({
      state,
      request,
      response,
      url: new URL(request.url ?? "/", `http://${request.headers.host ?? "127.0.0.1"}`),
    });
  });
  await new Promise<void>((resolve) => server.listen(input.port ?? 0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  const url = `http://127.0.0.1:${port}`;
  state.issuer = `${url}/`;

  /** Writes relationships with `touch`, in batches of SpiceDB's 1000. */
  const touch = async (relationships: readonly Relationship[]): Promise<void> => {
    for (let start = 0; start < relationships.length; start += WRITE_BATCH_SIZE) {
      valueOf(
        await writeRelationships(state, {
          updates: relationships
            .slice(start, start + WRITE_BATCH_SIZE)
            .map((relationship) => ({ operation: "touch" as const, relationship })),
        }),
      );
    }
  };

  /** The relationship that gives the organisation access to the product while it is enabled. */
  const enabledRelationship = (tenantId: string): Relationship => ({
    resource: { type: "tenant", id: tenantId },
    relation: `enabled_${namespace}`,
    subject: product,
  });

  /** The service account of the product as a subject. */
  const service = { type: "service_account", id: manifest.slug };

  /** Enables or disables the product for an organisation and keeps its relationships in step with it. */
  const setProductEnabled = async (tenantId: string, enabled: boolean): Promise<void> => {
    const tenant = state.tenants.get(tenantId);
    if (tenant === undefined) throw new Error(`No organization ${tenantId}.`);
    tenant.enabled = enabled;
    const member = { resource: { type: "tenant", id: tenantId }, relation: "member", subject: service };
    valueOf(
      await writeRelationships(state, {
        updates: [enabledRelationship(tenantId), member].map((relationship) => ({
          operation: enabled ? "touch" : "delete",
          relationship,
        })),
      }),
    );
  };

  /** Issues an opaque proxy token for what it stands for. */
  const issueToken = (token: IssuedToken): string => {
    const value = `fpt_${randomBytes(24).toString("base64url")}`;
    state.tokens.set(value, token);
    return value;
  };

  await touch(productPrincipals);

  return {
    url,
    port,
    issuer: state.issuer,
    productSlug: manifest.slug,
    namespace,
    spiceDb,
    setProductUrl: (productUrl) => {
      state.productUrl = productUrl;
    },
    addOrganization: async (enabled = false) => {
      const tenantId = createUuidV7();
      state.tenants.set(tenantId, { id: tenantId, enabled: false, deletions: new Map() });
      await touch([{ resource: { type: "tenant", id: tenantId }, relation: "service", subject: service }]);
      if (enabled) await setProductEnabled(tenantId, true);
      return { tenantId };
    },
    setProductEnabled,
    startDeletion: async ({ tenantId, eventType }) => {
      const tenant = state.tenants.get(tenantId);
      if (tenant === undefined) throw new Error(`No organization ${tenantId}.`);
      await setProductEnabled(tenantId, false);
      tenant.deletions.set(eventType, { id: createUuidV7(), confirmedAt: null });
      return {
        id: createUuidV7(),
        type: eventType,
        tenantId,
        occurredAt: new Date().toISOString(),
        actor: { type: "system" },
        data:
          eventType === "platform.tenant.purge_due" ? { tenantId } : { tenantId, productId: manifest.slug },
      };
    },
    finishDeletion: ({ tenantId, eventType }) => {
      if (eventType === "platform.tenant.purge_due") state.tenants.delete(tenantId);
      else state.tenants.get(tenantId)?.deletions.delete(eventType);
    },
    deletionConfirmedAt: ({ tenantId, eventType }) =>
      state.tenants.get(tenantId)?.deletions.get(eventType)?.confirmedAt,
    isProductEnabled: (tenantId) => hasEnabledProduct(state.tenants.get(tenantId)),
    addPrincipal: async (principalInput) => {
      if (!state.tenants.has(principalInput.tenantId))
        throw new Error(`No organization ${principalInput.tenantId}.`);
      const id = createUuidV7();
      const principal: FakePrincipal = {
        id,
        type: principalInput.type,
        tenantId: principalInput.tenantId,
        token: issueToken({ principalId: id }),
      };
      state.principals.set(id, principal);
      await touch(fakeTenantRelationships(principal));
      return principal;
    },
    grantPermission: async (grant) => {
      const principal = state.principals.get(grant.principalId);
      if (principal === undefined) throw new Error(`No principal ${grant.principalId}.`);
      await touch([
        {
          resource: { type: "tenant", id: principal.tenantId },
          relation: `assigned_${spiceDbPermissionNameOf(grant.permission)}`,
          subject: { type: principal.type, id: principal.id },
        },
      ]);
    },
    issueAccessToken: (token) => {
      if (!state.principals.has(token.principalId)) throw new Error(`No principal ${token.principalId}.`);
      return issueToken(token);
    },
    writeRelationships: async (relationships) => {
      await touch(relationships);
    },
    productPathOf: (path) =>
      `${state.productUrl === undefined ? "" : new URL(state.productUrl).pathname.replace(/\/+$/u, "")}${path}`,
    mintProductJwt: async (jwt) => valueOf(await mintProductJwt(state, jwt)),
    receivedEvents: () => [...state.events],
    reset: async () => {
      for (const resourceType of [
        ...BASE_DEFINITIONS,
        ...fragmentDefinitionsOf(manifest.schema, namespace),
      ]) {
        valueOf(await deleteRelationships(state, { filter: { resourceType } }));
      }
      await touch(productPrincipals);
      state.tenants.clear();
      state.principals.clear();
      state.tokens.clear();
      state.idempotentWrites.clear();
      state.events.length = 0;
    },
    stop: async () => {
      server.closeAllConnections();
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
      await ownSpiceDb?.container.stop();
    },
  };
}

/** The value of a result; its error is thrown, as a fixture fails its test. */
function valueOf<TValue>(
  result: IResult<TValue, { readonly detail: string; readonly cause?: unknown }>,
): TValue {
  if (!result.isOk) throw new Error(result.error.detail, { cause: result.error.cause });
  return result.value;
}
