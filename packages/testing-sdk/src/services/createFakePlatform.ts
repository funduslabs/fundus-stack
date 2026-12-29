import { type IRelationship, spiceDbPermissionNameOf } from "@fundusstack/server-sdk/spicedb";
import { createUuidV7, type IEventEnvelope } from "@fundusstack/platform-sdk/core";
import type { IAddPrincipalArgs } from "../interfaces/IAddPrincipalArgs.ts";
import type { IDeletionEventOfArgs } from "../interfaces/IDeletionEventOfArgs.ts";
import type { IFakeOrganization } from "../interfaces/IFakeOrganization.ts";
import type { IFakePermissionGrant } from "../interfaces/IFakePermissionGrant.ts";
import type { IFakePlatform } from "../interfaces/IFakePlatform.ts";
import type { IFakePlatformContext } from "../interfaces/IFakePlatformContext.ts";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";
import type { IFakePrincipal } from "../interfaces/IFakePrincipal.ts";
import type { ISetDemoModeArgs } from "../interfaces/ISetDemoModeArgs.ts";
import type { IIssueAccessTokenArgs } from "../interfaces/IIssueAccessTokenArgs.ts";
import { deleteFakeRelationships } from "./deleteFakeRelationships.ts";
import { deletionEventOf } from "./deletionEventOf.ts";
import { fakeTenantRelationships } from "./fakeTenantRelationships.ts";
import { hasEnabledProduct } from "./hasEnabledProduct.ts";
import { issueFakeToken } from "./issueFakeToken.ts";
import { certificateAuthorityOf } from "./certificateAuthorityOf.ts";
import { mintProductJwt } from "./mintProductJwt.ts";
import { setFakeProductEnabled } from "./setFakeProductEnabled.ts";
import { touchRelationships } from "./touchRelationships.ts";
import { valueOrThrow } from "./valueOrThrow.ts";

/**
 * The running fake platform as `startFakePlatform` returns it: what the
 * steps set up and read, wired to the state, server and SpiceDB of its
 * context. Its operations throw for an unknown organisation or principal
 * and for a failed write, as a fixture fails its test.
 *
 * @param context - The state, server and SpiceDB of the fake platform, its product's principals, and how to set the product's URL.
 * @returns The fake platform.
 */
export function createFakePlatform(context: IFakePlatformContext): IFakePlatform {
  const { state } = context;
  const setProductEnabled = (tenantId: string, isEnabled: boolean): Promise<void> =>
    setFakeProductEnabled(state, { tenantId, isEnabled });
  return {
    url: context.url,
    port: context.port,
    issuer: state.issuer,
    productSlug: state.manifest.slug,
    namespace: state.namespace,
    spiceDb: context.spiceDb,
    setProductUrl: context.setProductUrl,
    addOrganization: (isEnabled = false) => addOrganization(state, isEnabled),
    setProductEnabled,
    setDemoMode: (input) => setDemoMode(state, input),
    startDeletion: (input) => startDeletion(state, input),
    finishDeletion: ({ tenantId, eventType }) => {
      if (eventType === "platform.tenant.purge_due") state.tenants.delete(tenantId);
      else state.tenants.get(tenantId)?.deletions.delete(eventType);
    },
    deletionConfirmedAt: ({ tenantId, eventType }) =>
      state.tenants.get(tenantId)?.deletions.get(eventType)?.confirmedAt,
    isProductEnabled: (tenantId) => hasEnabledProduct(state.tenants.get(tenantId)),
    addPrincipal: (input) => addPrincipal(state, input),
    grantPermission: (grant) => grantPermission(state, grant),
    issueAccessToken: (token) => issueAccessToken(state, token),
    writeRelationships: (relationships) => touch(state, relationships),
    productPathOf: (path) => productPathOf(state, path),
    mintProductJwt: async (jwt) => valueOrThrow(await mintProductJwt(state, jwt)),
    receivedEvents: () => [...state.events.values()],
    serviceAccountsOf: (tenantId) =>
      [...state.serviceAccounts.values()].filter((serviceAccount) => serviceAccount.tenantId === tenantId),
    certificateAuthorityOf: (tenantId) => certificateAuthorityOf(state, tenantId),
    reset: () => reset(context),
    stop: () => stop(context),
  };
}

/** Writes relationships with `touch`; a failure fails the test. */
async function touch(state: IFakePlatformState, relationships: readonly IRelationship[]): Promise<void> {
  valueOrThrow(await touchRelationships(state, relationships));
}

/** Creates an organisation whose service account is the product's, the product enabled for it or not. */
async function addOrganization(state: IFakePlatformState, isEnabled: boolean): Promise<IFakeOrganization> {
  const tenantId = createUuidV7();
  state.tenants.set(tenantId, { id: tenantId, isEnabled: false, deletions: new Map() });
  await touch(state, [
    {
      resource: { type: "tenant", id: tenantId },
      relation: "service",
      subject: { type: "service_account", id: state.manifest.slug },
    },
  ]);
  if (isEnabled) await setFakeProductEnabled(state, { tenantId, isEnabled: true });
  return { tenantId };
}

/** Sets all the fake platform says about the demo mode of an organisation; what the input leaves out is unknown. */
function setDemoMode(state: IFakePlatformState, input: ISetDemoModeArgs): void {
  const tenant = state.tenants.get(input.tenantId);
  if (tenant === undefined) throw new Error(`No organization ${input.tenantId}.`);
  const { mode: demoMode, handedOverAt, peopleCount } = input;
  state.tenants.set(input.tenantId, { ...tenant, demoMode, handedOverAt, peopleCount });
}

/** Disables the product for an organisation and opens its deletion of one stage. */
async function startDeletion(
  state: IFakePlatformState,
  input: IDeletionEventOfArgs,
): Promise<IEventEnvelope> {
  const { tenantId, eventType } = input;
  const tenant = state.tenants.get(tenantId);
  if (tenant === undefined) throw new Error(`No organization ${tenantId}.`);
  await setFakeProductEnabled(state, { tenantId, isEnabled: false });
  tenant.deletions.set(eventType, { id: createUuidV7(), confirmedAt: null });
  return deletionEventOf({ tenantId, eventType }, state.manifest.slug);
}

/** Creates a user or service account of an organisation with a token of its own. */
async function addPrincipal(state: IFakePlatformState, input: IAddPrincipalArgs): Promise<IFakePrincipal> {
  if (!state.tenants.has(input.tenantId)) throw new Error(`No organization ${input.tenantId}.`);
  const id = createUuidV7();
  const principal: IFakePrincipal = {
    id,
    type: input.type,
    tenantId: input.tenantId,
    token: issueFakeToken(state, { principalId: id }),
  };
  state.principals.set(id, principal);
  await touch(state, fakeTenantRelationships(principal));
  return principal;
}

/** Grants a principal a permission on its organisation. */
async function grantPermission(state: IFakePlatformState, grant: IFakePermissionGrant): Promise<void> {
  const principal = state.principals.get(grant.principalId);
  if (principal === undefined) throw new Error(`No principal ${grant.principalId}.`);
  await touch(state, [
    {
      resource: { type: "tenant", id: principal.tenantId },
      relation: `assigned_${spiceDbPermissionNameOf(grant.permission)}`,
      subject: { type: principal.type, id: principal.id },
    },
  ]);
}

/** Issues an access token of a known principal. */
function issueAccessToken(state: IFakePlatformState, token: IIssueAccessTokenArgs): string {
  if (!state.principals.has(token.principalId)) throw new Error(`No principal ${token.principalId}.`);
  return issueFakeToken(state, token);
}

/** The path of a request to the product: the path of the product's URL, without trailing slashes, and `path`. */
function productPathOf(state: IFakePlatformState, path: string): string {
  const productUrl = state.productUrl();
  return `${productUrl === undefined ? "" : new URL(productUrl).pathname.replace(/\/+$/u, "")}${path}`;
}

/** Forgets every organisation, principal, token, write and event, and writes the product's principals again. */
async function reset(context: IFakePlatformContext): Promise<void> {
  const { state } = context;
  valueOrThrow(await deleteFakeRelationships(state));
  await touch(state, context.productPrincipals);
  state.tenants.clear();
  state.principals.clear();
  state.tokens.clear();
  state.idempotentWrites.clear();
  state.events.clear();
  state.serviceAccounts.clear();
  state.certificateAuthorities.clear();
}

/** Closes the server and stops the SpiceDB the fake platform started itself. */
async function stop(context: IFakePlatformContext): Promise<void> {
  const { server } = context;
  server.closeAllConnections();
  await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  await context.ownSpiceDb?.container.stop();
}
