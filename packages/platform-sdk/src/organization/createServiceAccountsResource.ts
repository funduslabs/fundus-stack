import type { ApiError } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { platformError } from "../http/platformError.ts";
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
import { toDirectAssignment } from "../http/toDirectAssignment.ts";
import { toServiceAccount } from "../http/toServiceAccount.ts";
import type { JsonApiAnswer, RequestOptions } from "@fundusstack/api-client";
import type { DirectAssignment } from "../interfaces/DirectAssignment.ts";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import type { ServiceAccountsResource } from "../interfaces/ServiceAccountsResource.ts";
import { createServiceAccountCredentialsResource } from "./createServiceAccountCredentialsResource.ts";

/** The path of one service account. */
const ITEM = "/api/platform/v1/organization/service-accounts/{id}";

/** A service account as read, with the `ETag` of its representation. */
interface VersionedServiceAccount {
  /** The service account. */
  readonly serviceAccount: ServiceAccount;
  /** Its `ETag`; empty when the answer had none. */
  readonly etag: string;
}

/**
 * The service accounts of the organisation (`/organization/service-accounts`):
 * read, create, update, suspend and delete them, their client secrets and public keys, and the
 * roles and permissions given to them directly.
 */
export function createServiceAccountsResource(api: PlatformApi): ServiceAccountsResource {
  const operation = "GET /organization/service-accounts";
  const itemOperation = "GET /organization/service-accounts/{id}";
  const rolesOperation = "GET /organization/service-accounts/{id}/relationships/roles";
  const permissionsOperation = "GET /organization/service-accounts/{id}/relationships/permissions";
  /** One page of the roles given to an account directly. */
  const rolesPage = async (
    id: string,
    input: (PageSizeInput & RequestOptions) | undefined,
    after: string | undefined,
  ): Promise<IResult<PlatformPage<DirectAssignment>, ApiError>> => {
    const checkedId = requireId(id, "service account");
    if (!checkedId.isOk) return checkedId;
    const query = listQuery(input, after);
    if (!query.isOk) return query;
    return readResourcePage(
      () =>
        api.GET(`${ITEM}/relationships/roles`, {
          params: { path: { id: checkedId.value }, query: query.value },
          headers: jsonApiAccept,
          ...signalOption(input?.signal),
        }),
      rolesOperation,
      (value) => toDirectAssignment(value, { operation: rolesOperation, type: "roles" }),
    );
  };
  /** One page of the permissions given to an account directly. */
  const permissionsPage = async (
    id: string,
    input: (PageSizeInput & RequestOptions) | undefined,
    after: string | undefined,
  ): Promise<IResult<PlatformPage<DirectAssignment>, ApiError>> => {
    const checkedId = requireId(id, "service account");
    if (!checkedId.isOk) return checkedId;
    const query = listQuery(input, after);
    if (!query.isOk) return query;
    return readResourcePage(
      () =>
        api.GET(`${ITEM}/relationships/permissions`, {
          params: { path: { id: checkedId.value }, query: query.value },
          headers: jsonApiAccept,
          ...signalOption(input?.signal),
        }),
      permissionsOperation,
      (value) => toDirectAssignment(value, { operation: permissionsOperation, type: "permissions" }),
    );
  };
  /** Reads a service account and the answer it came in, for its `ETag`. */
  const read = async (
    id: string,
    signal?: AbortSignal,
  ): Promise<IResult<VersionedServiceAccount, ApiError>> => {
    const checkedId = requireId(id, "service account");
    if (!checkedId.isOk) return checkedId;
    return readServiceAccount(
      () =>
        api.GET(ITEM, {
          params: { path: { id: checkedId.value } },
          headers: jsonApiAccept,
          ...signalOption(signal),
        }),
      itemOperation,
    );
  };
  /**
   * The `ETag` of the account as the caller last read it: refused with
   * `412` when its representation changed since. The platform's `ETag` is
   * a hash of that representation, so an equal representation has the
   * caller's `ETag`, and any change (a write in the same millisecond, an
   * expiry that changed the status) is refused.
   */
  const etagOf = async (expected: ServiceAccount): Promise<IResult<string, ApiError>> => {
    const current = await read(expected.id);
    if (!current.isOk) return current;
    const { serviceAccount, etag } = current.value;
    if (!sameRepresentation(serviceAccount, expected)) {
      return err(
        platformError(
          "precondition_failed",
          "The service account changed since it was read. Read it again and retry.",
        ),
      );
    }
    if (etag === "") return err(malformedAnswer(itemOperation));
    return ok(etag);
  };
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/service-accounts", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toServiceAccount(value, operation),
      );
    }),
    get: async (id, options) => serviceAccountOf(await read(id, options?.signal)),
    create: async (input) => {
      const ownerId = requireId(input.ownerId, "user");
      if (!ownerId.isOk) return ownerId;
      return serviceAccountOf(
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
                    owner: { data: { type: "users", id: ownerId.value } },
                  },
                },
              },
            }),
          "POST /organization/service-accounts",
        ),
      );
    },
    update: async ({ serviceAccount, changes }) => {
      const id = requireId(serviceAccount.id, "service account");
      if (!id.isOk) return id;
      const etag = await etagOf(serviceAccount);
      if (!etag.isOk) return etag;
      return serviceAccountOf(
        await readServiceAccount(
          () =>
            api.PATCH(ITEM, {
              params: { path: { id: id.value }, header: { "If-Match": etag.value } },
              headers: jsonApiContent,
              body: { data: { type: "service-accounts", id: id.value, attributes: { ...changes } } },
            }),
          "PATCH /organization/service-accounts/{id}",
        ),
      );
    },
    delete: async (serviceAccount) => {
      const id = requireId(serviceAccount.id, "service account");
      if (!id.isOk) return id;
      const etag = await etagOf(serviceAccount);
      if (!etag.isOk) return etag;
      return sendWithoutContent(() =>
        api.DELETE(ITEM, {
          params: { path: { id: id.value }, header: { "If-Match": etag.value } },
          headers: jsonApiAccept,
        }),
      );
    },
    credentials: createServiceAccountCredentialsResource(api),
    roles: (id, options) => readLinkage((after) => rolesPage(id, options, after)),
    rolesPage: (id, input) => rolesPage(id, input, input?.after),
    addRoles: async ({ serviceAccountId, ids }) => {
      const checkedServiceAccountId = requireId(serviceAccountId, "service account");
      if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
      const linkage = roleLinkage(ids);
      if (!linkage.isOk) return linkage;
      return sendWithoutContent(() =>
        api.POST(`${ITEM}/relationships/roles`, {
          params: { path: { id: checkedServiceAccountId.value } },
          headers: jsonApiContent,
          body: { data: linkage.value },
        }),
      );
    },
    removeRoles: async ({ serviceAccountId, ids }) => {
      const checkedServiceAccountId = requireId(serviceAccountId, "service account");
      if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
      const linkage = roleLinkage(ids);
      if (!linkage.isOk) return linkage;
      return sendWithoutContent(() =>
        api.DELETE(`${ITEM}/relationships/roles`, {
          params: { path: { id: checkedServiceAccountId.value } },
          headers: jsonApiContent,
          body: { data: linkage.value },
        }),
      );
    },
    permissions: (id, options) => readLinkage((after) => permissionsPage(id, options, after)),
    permissionsPage: (id, input) => permissionsPage(id, input, input?.after),
    addPermissions: async ({ serviceAccountId, ids }) => {
      const checkedServiceAccountId = requireId(serviceAccountId, "service account");
      if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
      const linkage = permissionLinkage(ids);
      if (!linkage.isOk) return linkage;
      return sendWithoutContent(() =>
        api.POST(`${ITEM}/relationships/permissions`, {
          params: { path: { id: checkedServiceAccountId.value } },
          headers: jsonApiContent,
          body: { data: linkage.value },
        }),
      );
    },
    removePermissions: async ({ serviceAccountId, ids }) => {
      const checkedServiceAccountId = requireId(serviceAccountId, "service account");
      if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
      const linkage = permissionLinkage(ids);
      if (!linkage.isOk) return linkage;
      return sendWithoutContent(() =>
        api.DELETE(`${ITEM}/relationships/permissions`, {
          params: { path: { id: checkedServiceAccountId.value } },
          headers: jsonApiContent,
          body: { data: linkage.value },
        }),
      );
    },
  };
}

/** The resource identifiers of roles, each id checked. */
function roleLinkage(ids: readonly string[]): IResult<{ type: "roles"; id: string }[], ApiError> {
  const checked = requireIds(ids, (id) => requireId(id, "role"));
  return checked.isOk ? ok(checked.value.map((id) => ({ type: "roles" as const, id }))) : checked;
}

/** The resource identifiers of permissions, each id checked. */
function permissionLinkage(ids: readonly string[]): IResult<{ type: "permissions"; id: string }[], ApiError> {
  const checked = requireIds(ids, requirePermissionId);
  return checked.isOk ? ok(checked.value.map((id) => ({ type: "permissions" as const, id }))) : checked;
}

/** The service account of a read, without its ETag. */
function serviceAccountOf(
  read: IResult<VersionedServiceAccount, ApiError>,
): IResult<ServiceAccount, ApiError> {
  return read.isOk ? ok(read.value.serviceAccount) : read;
}

/** Sends a request answered with one service account and returns it with the answer's `ETag`. */
async function readServiceAccount(
  request: () => Promise<JsonApiAnswer>,
  operation: string,
): Promise<IResult<VersionedServiceAccount, ApiError>> {
  const answered = await answerOf(request());
  if (!answered.isOk) return answered;
  const { data, error, response } = answered.value;
  if (!response.ok) return err(toPlatformError(response, error));
  if (typeof data !== "object" || data === null || !("data" in data)) return err(malformedAnswer(operation));
  const serviceAccount = toServiceAccount(data.data, operation);
  if (!serviceAccount.isOk) return serviceAccount;
  return ok({ serviceAccount: serviceAccount.value, etag: response.headers.get("etag") ?? "" });
}

/** Whether two reads of a service account show the same attributes and owner. */
function sameRepresentation(current: ServiceAccount, expected: ServiceAccount): boolean {
  const keys = new Set([...Object.keys(current), ...Object.keys(expected)]);
  return [...keys].every(
    (key) => current[key as keyof ServiceAccount] === expected[key as keyof ServiceAccount],
  );
}
