import { FundusError } from "@fundusstack/core";
import { answerOf } from "../http/platformJsonApi.ts";
import { jsonApiAccept } from "@fundusstack/api-client";
import { jsonApiContent } from "../http/jsonApiContent.ts";
import { listOperations } from "../http/platformJsonApi.ts";
import { listQuery } from "@fundusstack/api-client";
import { malformedAnswer } from "../http/platformJsonApi.ts";
import { readLinkage } from "../http/readLinkage.ts";
import { readResourcePage } from "../http/platformJsonApi.ts";
import { requireId } from "../http/requireId.ts";
import { requireIds } from "../http/requireIds.ts";
import { requirePermissionId } from "../http/requirePermissionId.ts";
import { sendWithoutContent } from "../http/sendWithoutContent.ts";
import { signalOption } from "@fundusstack/api-client";
import { toPlatformError } from "../http/platformJsonApi.ts";
import { toServiceAccount } from "../http/toServiceAccount.ts";
import type { JsonApiAnswer } from "@fundusstack/api-client";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import type { ServiceAccountsResource } from "../interfaces/ServiceAccountsResource.ts";
import { createServiceAccountCredentialsResource } from "./createServiceAccountCredentialsResource.ts";

/** The path of one service account. */
const ITEM = "/api/platform/v1/organization/service-accounts/{id}";

/**
 * The service accounts of the organisation (`/organization/service-accounts`):
 * read, create, update, suspend and delete them, their client secrets and public keys, and the
 * roles and permissions given to them directly.
 */
export function createServiceAccountsResource(api: PlatformApi): ServiceAccountsResource {
  const operation = "GET /organization/service-accounts";
  const itemOperation = "GET /organization/service-accounts/{id}";
  /** Reads a service account and the answer it came in, for its `ETag`. */
  const read = (id: string, signal?: AbortSignal) =>
    readServiceAccount(
      () =>
        api.GET(ITEM, {
          params: { path: { id: requireId(id, "service account") } },
          headers: jsonApiAccept,
          ...signalOption(signal),
        }),
      itemOperation,
    );
  /**
   * The `ETag` of the account as the caller last read it: refused with
   * `412` when its representation changed since. The platform's `ETag` is
   * a hash of that representation, so an equal representation has the
   * caller's `ETag`, and any change (a write in the same millisecond, an
   * expiry that changed the status) is refused.
   */
  const etagOf = async (expected: ServiceAccount): Promise<string> => {
    const { serviceAccount, etag } = await read(expected.id);
    if (!sameRepresentation(serviceAccount, expected)) {
      throw new FundusError(
        "precondition_failed",
        "The service account changed since it was read. Read it again and retry.",
        { status: 412 },
      );
    }
    if (etag === "") throw malformedAnswer(itemOperation);
    return etag;
  };
  return {
    ...listOperations((input, after, signal) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/service-accounts", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toServiceAccount(value, operation),
      ),
    ),
    get: async (id, options) => (await read(id, options?.signal)).serviceAccount,
    create: async (input) =>
      (
        await readServiceAccount(
          () =>
            api.POST("/api/platform/v1/organization/service-accounts", {
              ...(input.idempotencyKey === undefined
                ? {}
                : { params: { header: { "Idempotency-Key": input.idempotencyKey } } }),
              headers: jsonApiContent,
              body: {
                data: {
                  type: "service-accounts",
                  attributes: {
                    name: input.name,
                    ...(input.description === undefined ? {} : { description: input.description }),
                    ...(input.expiresAt === undefined ? {} : { expiresAt: input.expiresAt }),
                  },
                  relationships: {
                    owner: { data: { type: "users", id: requireId(input.ownerId, "user") } },
                  },
                },
              },
            }),
          "POST /organization/service-accounts",
        )
      ).serviceAccount,
    update: async ({ serviceAccount, changes }) => {
      const id = requireId(serviceAccount.id, "service account");
      const etag = await etagOf(serviceAccount);
      return (
        await readServiceAccount(
          () =>
            api.PATCH(ITEM, {
              params: { path: { id }, header: { "If-Match": etag } },
              headers: jsonApiContent,
              body: { data: { type: "service-accounts", id, attributes: { ...changes } } },
            }),
          "PATCH /organization/service-accounts/{id}",
        )
      ).serviceAccount;
    },
    delete: async (serviceAccount) => {
      const id = requireId(serviceAccount.id, "service account");
      const etag = await etagOf(serviceAccount);
      await sendWithoutContent(() =>
        api.DELETE(ITEM, {
          params: { path: { id }, header: { "If-Match": etag } },
          headers: jsonApiAccept,
        }),
      );
    },
    credentials: createServiceAccountCredentialsResource(api),
    roles: (id, options) =>
      readLinkage(
        () =>
          api.GET(`${ITEM}/relationships/roles`, {
            params: { path: { id: requireId(id, "service account") } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/service-accounts/{id}/relationships/roles", type: "roles" },
      ),
    addRoles: ({ serviceAccountId, ids }) =>
      sendWithoutContent(() =>
        api.POST(`${ITEM}/relationships/roles`, {
          params: { path: { id: requireId(serviceAccountId, "service account") } },
          headers: jsonApiContent,
          body: { data: roleLinkage(ids) },
        }),
      ),
    removeRoles: ({ serviceAccountId, ids }) =>
      sendWithoutContent(() =>
        api.DELETE(`${ITEM}/relationships/roles`, {
          params: { path: { id: requireId(serviceAccountId, "service account") } },
          headers: jsonApiContent,
          body: { data: roleLinkage(ids) },
        }),
      ),
    permissions: (id, options) =>
      readLinkage(
        () =>
          api.GET(`${ITEM}/relationships/permissions`, {
            params: { path: { id: requireId(id, "service account") } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        {
          operation: "GET /organization/service-accounts/{id}/relationships/permissions",
          type: "permissions",
        },
      ),
    addPermissions: ({ serviceAccountId, ids }) =>
      sendWithoutContent(() =>
        api.POST(`${ITEM}/relationships/permissions`, {
          params: { path: { id: requireId(serviceAccountId, "service account") } },
          headers: jsonApiContent,
          body: { data: permissionLinkage(ids) },
        }),
      ),
    removePermissions: ({ serviceAccountId, ids }) =>
      sendWithoutContent(() =>
        api.DELETE(`${ITEM}/relationships/permissions`, {
          params: { path: { id: requireId(serviceAccountId, "service account") } },
          headers: jsonApiContent,
          body: { data: permissionLinkage(ids) },
        }),
      ),
  };
}

/** The resource identifiers of roles, each id checked. */
function roleLinkage(ids: readonly string[]) {
  return requireIds(ids, (id) => requireId(id, "role")).map((id) => ({ type: "roles" as const, id }));
}

/** The resource identifiers of permissions, each id checked. */
function permissionLinkage(ids: readonly string[]) {
  return requireIds(ids, requirePermissionId).map((id) => ({ type: "permissions" as const, id }));
}

/** Sends a request answered with one service account and returns it with the answer's `ETag`. */
async function readServiceAccount(
  request: () => Promise<JsonApiAnswer>,
  operation: string,
): Promise<{ serviceAccount: ServiceAccount; etag: string }> {
  const { data, error, response } = await answerOf(request());
  if (!response.ok) throw toPlatformError(response, error);
  if (typeof data !== "object" || data === null || !("data" in data)) throw malformedAnswer(operation);
  return { serviceAccount: toServiceAccount(data.data, operation), etag: response.headers.get("etag") ?? "" };
}

/** Whether two reads of a service account show the same attributes and owner. */
function sameRepresentation(current: ServiceAccount, expected: ServiceAccount): boolean {
  const keys = new Set([...Object.keys(current), ...Object.keys(expected)]);
  return [...keys].every(
    (key) => current[key as keyof ServiceAccount] === expected[key as keyof ServiceAccount],
  );
}
