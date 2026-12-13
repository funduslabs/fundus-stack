import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import {
  composeSchema,
  deleteRelationships,
  schemaFragmentProblemOf,
  writeRelationships,
  writeSchema,
  type Relationship,
} from "@funduslabs/authz";
import { createId } from "@funduslabs/core";
import { namespaceOf, validateManifest } from "@funduslabs/manifest";
import { startSpiceDb } from "../containers/startSpiceDb.ts";
import type { FakeLicenseStatus } from "./interfaces/FakeLicenseStatus.ts";
import type { FakePlatform } from "./interfaces/FakePlatform.ts";
import type { FakePlatformInput } from "./interfaces/FakePlatformInput.ts";
import type { FakePlatformState } from "./interfaces/FakePlatformState.ts";
import type { FakePrincipal } from "./interfaces/FakePrincipal.ts";
import type { IssuedToken } from "./interfaces/IssuedToken.ts";
import { definitionsOf } from "./mappers/definitionsOf.ts";
import { effectiveLicenseStatus } from "./mappers/effectiveLicenseStatus.ts";
import { hasLicensedAccess } from "./mappers/hasLicensedAccess.ts";
import { licenseExpiryOf } from "./mappers/licenseExpiryOf.ts";
import { spiceDbPermissionOf } from "./mappers/spiceDbPermissionOf.ts";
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
 * credentials grant for the product credential, the authorisation API
 * (`/authz/*`), `POST /events` (recorded for assertions),
 * `GET /organization/licenses`, and the proxy for `/api/<slug>/…`, which
 * checks license and permissions and forwards to the product with a fresh
 * product JWT. The manifest must be valid and its fragment follow ADR
 * G-0011 §7.2, as the platform demands.
 */
export async function startFakePlatform(input: FakePlatformInput): Promise<FakePlatform> {
  const validated = validateManifest(input.manifest);
  if (!validated.ok) throw validated.error;
  const manifest = validated.value;
  const namespace = namespaceOf(manifest.id);
  const problem = schemaFragmentProblemOf({ namespace, fragment: manifest.schema });
  if (problem !== undefined) throw new Error(`The SpiceDB fragment of ${manifest.id} is invalid: ${problem}`);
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
  await writeSchema(
    state,
    composeSchema({
      permissions: [
        ...platformPermissions.map((id) => ({ id, namespace: "platform" })),
        ...["use", ...manifest.permissions.map((permission) => permission.name)].map((name) => ({
          id: `${namespace}.${name}`,
          namespace,
        })),
      ],
      products: [{ namespace, fragment: manifest.schema }],
    }),
  );
  const product = { type: "product", id: manifest.id };
  /** Every user and service account is a principal of the product, reached while a license gives access. */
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
      await writeRelationships(state, {
        updates: relationships
          .slice(start, start + WRITE_BATCH_SIZE)
          .map((relationship) => ({ operation: "touch" as const, relationship })),
      });
    }
  };

  /** The relationship that gives the organisation access to the product while its license does. */
  const licensedRelationship = (tenantId: string): Relationship => ({
    resource: { type: "tenant", id: tenantId },
    relation: `licensed_${namespace}`,
    subject: product,
  });

  /** Sets a license status and keeps the access relationship in step with it. */
  const setLicenseStatus = async (tenantId: string, status: FakeLicenseStatus): Promise<void> => {
    const tenant = state.tenants.get(tenantId);
    if (tenant === undefined) throw new Error(`No organization ${tenantId}.`);
    const now = new Date().toISOString();
    const expiredAt =
      status !== "expired" ? null : tenant.license?.status === "expired" ? tenant.license.expiredAt : now;
    if (tenant.license === undefined) {
      tenant.license = { id: createId("lic"), status, createdAt: now, updatedAt: now, expiredAt };
    } else {
      tenant.license.status = status;
      tenant.license.updatedAt = now;
      tenant.license.expiredAt = expiredAt;
    }
    await writeRelationships(state, {
      updates: [
        {
          operation: hasLicensedAccess(tenant) ? "touch" : "delete",
          relationship: licensedRelationship(tenantId),
        },
      ],
    });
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
    productSlug: manifest.id,
    namespace,
    spiceDb,
    setProductUrl: (productUrl) => {
      state.productUrl = productUrl;
    },
    addOrganization: async (license) => {
      const tenantId = createId("ten");
      state.tenants.set(tenantId, { id: tenantId });
      if (license !== undefined) await setLicenseStatus(tenantId, license);
      return { tenantId };
    },
    setLicenseStatus,
    licenseOf: (tenantId) => {
      const license = state.tenants.get(tenantId)?.license;
      if (license === undefined) return undefined;
      const expiredAt = licenseExpiryOf(license);
      return {
        id: license.id,
        status: effectiveLicenseStatus(license),
        expiredAt,
        dataRetainedUntil: expiredAt,
      };
    },
    addPrincipal: async (principalInput) => {
      if (!state.tenants.has(principalInput.tenantId))
        throw new Error(`No organization ${principalInput.tenantId}.`);
      const id = createId(principalInput.type === "user" ? "usr" : "sac");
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
          relation: `assigned_${spiceDbPermissionOf(grant.permission)}`,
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
    mintProductJwt: (jwt) => mintProductJwt(state, jwt),
    receivedEvents: () => [...state.events],
    reset: async () => {
      for (const resourceType of [...BASE_DEFINITIONS, ...definitionsOf(manifest.schema, namespace)]) {
        await deleteRelationships(state, { filter: { resourceType } });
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
