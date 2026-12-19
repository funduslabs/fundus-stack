import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import {
  schemaFragmentProblemOf,
  spiceDbPermissionNameOf,
  writeSchema,
  type IRelationship,
} from "@fundusstack/authz";
import { createUuidV7, type IResult } from "@fundusstack/core";
import { namespaceOf, validateManifest } from "@fundusstack/manifest";
import type { IFakePlatform } from "../interfaces/IFakePlatform.ts";
import type { IStartFakePlatformArgs } from "../interfaces/IStartFakePlatformArgs.ts";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";
import type { IFakePrincipal } from "../interfaces/IFakePrincipal.ts";
import { createFakeSigner } from "./createFakeSigner.ts";
import { createWriteQueue } from "./createWriteQueue.ts";
import { deletionEventOf } from "./deletionEventOf.ts";
import { fakePlatformSchemaOf } from "./fakePlatformSchemaOf.ts";
import { fakeTenantRelationships } from "./fakeTenantRelationships.ts";
import { deleteFakeRelationships } from "./deleteFakeRelationships.ts";
import { hasEnabledProduct } from "./hasEnabledProduct.ts";
import { issueFakeToken } from "./issueFakeToken.ts";
import { mintProductJwt } from "./mintProductJwt.ts";
import { productPrincipalsOf } from "./productPrincipalsOf.ts";
import { routeFakeRequest } from "./routeFakeRequest.ts";
import { startSpiceDb } from "./startSpiceDb.ts";
import { touchRelationships } from "./touchRelationships.ts";
import { writeProductEnabled } from "./writeProductEnabled.ts";

/**
 * Starts the fake platform for one product's black-box tests: an HTTP
 * server on 127.0.0.1 that plays the platform as the product sees it, with
 * one issuer for every tenant, backed by a real SpiceDB with the base
 * schema and the product's fragment. It serves the JWKS, the client
 * credentials and token exchange grants of the product, the authorisation
 * API (`/authz/*`), `POST /events` (recorded for assertions), the deletion
 * confirmations (`startDeletion`), and the proxy for `/api/<slug>/…`, which
 * answers `404` for an organisation that has not enabled the product,
 * checks permissions and forwards to the product with a fresh product JWT.
 * The manifest and its SpiceDB fragment must be valid, as the platform demands.
 *
 * @param input - The product's manifest and client secret, its URL, and an optional SpiceDB and port.
 * @returns The running fake platform: its URL and issuer, what the steps set up and read, and `stop`.
 */
export async function startFakePlatform(input: IStartFakePlatformArgs): Promise<IFakePlatform> {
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
  const productPrincipals = productPrincipalsOf(manifest.slug);
  // Requests reach the server only after `state` exists: this function returns its URL once `state` is written.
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
  const issuer = `${url}/`;
  let productUrl = input.productUrl;
  const state: IFakePlatformState = {
    spiceDb,
    manifest,
    namespace,
    clientSecret: input.clientSecret,
    issuer,
    productUrl: () => productUrl,
    signer: await createFakeSigner(() => issuer),
    tenants: new Map(),
    principals: new Map(),
    tokens: new Map(),
    idempotentWrites: new Map(),
    writeQueue: createWriteQueue(),
    events: new Map(),
  };
  valueOf(await writeSchema(state, fakePlatformSchemaOf(manifest, namespace)));

  /** Writes relationships with `touch`; a failure fails the test. */
  const touch = async (relationships: readonly IRelationship[]): Promise<void> => {
    valueOf(await touchRelationships(state, relationships));
  };

  /** The service account of the product as a subject. */
  const service = { type: "service_account", id: manifest.slug };

  /** Enables or disables the product for an organisation and keeps its relationships in step with it. */
  const setProductEnabled = async (tenantId: string, isEnabled: boolean): Promise<void> => {
    const tenant = state.tenants.get(tenantId);
    if (tenant === undefined) throw new Error(`No organization ${tenantId}.`);
    state.tenants.set(tenantId, { ...tenant, isEnabled });
    valueOf(await writeProductEnabled(state, { tenantId, slug: manifest.slug, namespace, isEnabled }));
  };

  await touch(productPrincipals);

  return {
    url,
    port,
    issuer: state.issuer,
    productSlug: manifest.slug,
    namespace,
    spiceDb,
    setProductUrl: (url) => {
      productUrl = url;
    },
    addOrganization: async (isEnabled = false) => {
      const tenantId = createUuidV7();
      state.tenants.set(tenantId, { id: tenantId, isEnabled: false, deletions: new Map() });
      await touch([{ resource: { type: "tenant", id: tenantId }, relation: "service", subject: service }]);
      if (isEnabled) await setProductEnabled(tenantId, true);
      return { tenantId };
    },
    setProductEnabled,
    startDeletion: async ({ tenantId, eventType }) => {
      const tenant = state.tenants.get(tenantId);
      if (tenant === undefined) throw new Error(`No organization ${tenantId}.`);
      await setProductEnabled(tenantId, false);
      tenant.deletions.set(eventType, { id: createUuidV7(), confirmedAt: null });
      return deletionEventOf({ tenantId, eventType }, manifest.slug);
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
      const principal: IFakePrincipal = {
        id,
        type: principalInput.type,
        tenantId: principalInput.tenantId,
        token: issueFakeToken(state, { principalId: id }),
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
      return issueFakeToken(state, token);
    },
    writeRelationships: async (relationships) => {
      await touch(relationships);
    },
    productPathOf: (path) =>
      `${productUrl === undefined ? "" : new URL(productUrl).pathname.replace(/\/+$/u, "")}${path}`,
    mintProductJwt: async (jwt) => valueOf(await mintProductJwt(state, jwt)),
    receivedEvents: () => [...state.events.values()],
    reset: async () => {
      valueOf(await deleteFakeRelationships(state));
      await touch(productPrincipals);
      state.tenants.clear();
      state.principals.clear();
      state.tokens.clear();
      state.idempotentWrites.clear();
      state.events.clear();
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
