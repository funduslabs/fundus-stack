import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { listQuery } from "../../api/services/listQuery.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { SERVICE_ACCOUNT_PATH } from "../constants/SERVICE_ACCOUNT_PATH.ts";
import { JSON_API_CONTENT } from "../constants/JSON_API_CONTENT.ts";
import { listOperations } from "./listOperations.ts";
import { readLinkage } from "./readLinkage.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { requireId } from "./requireId.ts";
import { sendWithoutContent } from "./sendWithoutContent.ts";
import { toServiceAccount } from "./toServiceAccount.ts";
import type { IAssignmentChange } from "../interfaces/IAssignmentChange.ts";
import type { INewServiceAccount } from "../interfaces/INewServiceAccount.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IServiceAccount } from "../interfaces/IServiceAccount.ts";
import type { IServiceAccountUpdate } from "../interfaces/IServiceAccountUpdate.ts";
import type { IServiceAccountsResource } from "../interfaces/IServiceAccountsResource.ts";
import { createServiceAccountCredentialsResource } from "./createServiceAccountCredentialsResource.ts";
import { permissionLinkage } from "./permissionLinkage.ts";
import { readServiceAccount } from "./readServiceAccount.ts";
import { readServiceAccountById } from "./readServiceAccountById.ts";
import { roleLinkage } from "./roleLinkage.ts";
import { serviceAccountEtagOf } from "./serviceAccountEtagOf.ts";
import { serviceAccountOf } from "./serviceAccountOf.ts";
import { serviceAccountPermissionsPage } from "./serviceAccountPermissionsPage.ts";
import { serviceAccountRolesPage } from "./serviceAccountRolesPage.ts";

/**
 * The service accounts of the organisation (`/organization/service-accounts`):
 * read, create, update, suspend and delete them, their client secrets and public keys, and the
 * roles and permissions given to them directly.
 *
 * @param api - The platform API the requests go through.
 * @returns The service accounts resource.
 */
export function createServiceAccountsResource(api: IPlatformApi): IServiceAccountsResource {
  const operation = "GET /organization/service-accounts";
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
    get: async (id, options) => serviceAccountOf(await readServiceAccountById(api, id, options?.signal)),
    create: (input) => createServiceAccount(api, input),
    update: (input) => updateServiceAccount(api, input),
    delete: (serviceAccount) => deleteServiceAccount(api, serviceAccount),
    credentials: createServiceAccountCredentialsResource(api),
    roles: (id, options) =>
      readLinkage((after) => serviceAccountRolesPage(api, { id, input: options, after })),
    rolesPage: (id, input) => serviceAccountRolesPage(api, { id, input, after: input?.after }),
    addRoles: (input) => changeRoles(api, input, "POST"),
    removeRoles: (input) => changeRoles(api, input, "DELETE"),
    permissions: (id, options) =>
      readLinkage((after) => serviceAccountPermissionsPage(api, { id, input: options, after })),
    permissionsPage: (id, input) => serviceAccountPermissionsPage(api, { id, input, after: input?.after }),
    addPermissions: (input) => changePermissions(api, input, "POST"),
    removePermissions: (input) => changePermissions(api, input, "DELETE"),
  };
}

/** `POST /organization/service-accounts`: a new service account owned by a user. */
async function createServiceAccount(
  api: IPlatformApi,
  input: INewServiceAccount,
): Promise<IResult<IServiceAccount, IApiError>> {
  const ownerId = requireId(input.ownerId, "user");
  if (!ownerId.isOk) return ownerId;
  return serviceAccountOf(
    await readServiceAccount(
      () =>
        api.POST("/api/platform/v1/organization/service-accounts", {
          ...(input.idempotencyKey === undefined
            ? {}
            : { params: { header: { "Idempotency-Key": input.idempotencyKey } } }),
          headers: JSON_API_CONTENT,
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
}

/** `PATCH /organization/service-accounts/{id}` with the `etag` of the service account as read. */
async function updateServiceAccount(
  api: IPlatformApi,
  input: IServiceAccountUpdate,
): Promise<IResult<IServiceAccount, IApiError>> {
  const { serviceAccount, changes } = input;
  const id = requireId(serviceAccount.id, "service account");
  if (!id.isOk) return id;
  const etag = await serviceAccountEtagOf(api, serviceAccount);
  if (!etag.isOk) return etag;
  return serviceAccountOf(
    await readServiceAccount(
      () =>
        api.PATCH(SERVICE_ACCOUNT_PATH, {
          params: { path: { id: id.value }, header: { "If-Match": etag.value } },
          headers: JSON_API_CONTENT,
          body: { data: { type: "service-accounts", id: id.value, attributes: { ...changes } } },
        }),
      "PATCH /organization/service-accounts/{id}",
    ),
  );
}

/** `DELETE /organization/service-accounts/{id}` with the `etag` of the service account as read. */
async function deleteServiceAccount(
  api: IPlatformApi,
  serviceAccount: IServiceAccount,
): Promise<IResult<void, IApiError>> {
  const id = requireId(serviceAccount.id, "service account");
  if (!id.isOk) return id;
  const etag = await serviceAccountEtagOf(api, serviceAccount);
  if (!etag.isOk) return etag;
  return sendWithoutContent(() =>
    api.DELETE(SERVICE_ACCOUNT_PATH, {
      params: { path: { id: id.value }, header: { "If-Match": etag.value } },
      headers: jsonApiAccept,
    }),
  );
}

/** `POST` (give) or `DELETE` (take) `…/relationships/roles`: the roles of a service account given directly. */
async function changeRoles(
  api: IPlatformApi,
  input: IAssignmentChange,
  method: "POST" | "DELETE",
): Promise<IResult<void, IApiError>> {
  const checkedServiceAccountId = requireId(input.serviceAccountId, "service account");
  if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
  const linkage = roleLinkage(input.ids);
  if (!linkage.isOk) return linkage;
  const request = {
    params: { path: { id: checkedServiceAccountId.value } },
    headers: JSON_API_CONTENT,
    body: { data: linkage.value },
  };
  return sendWithoutContent(() =>
    method === "POST"
      ? api.POST(`${SERVICE_ACCOUNT_PATH}/relationships/roles`, request)
      : api.DELETE(`${SERVICE_ACCOUNT_PATH}/relationships/roles`, request),
  );
}

/** `POST` (give) or `DELETE` (take) `…/relationships/permissions`: the permissions of a service account given directly. */
async function changePermissions(
  api: IPlatformApi,
  input: IAssignmentChange,
  method: "POST" | "DELETE",
): Promise<IResult<void, IApiError>> {
  const checkedServiceAccountId = requireId(input.serviceAccountId, "service account");
  if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
  const linkage = permissionLinkage(input.ids);
  if (!linkage.isOk) return linkage;
  const request = {
    params: { path: { id: checkedServiceAccountId.value } },
    headers: JSON_API_CONTENT,
    body: { data: linkage.value },
  };
  return sendWithoutContent(() =>
    method === "POST"
      ? api.POST(`${SERVICE_ACCOUNT_PATH}/relationships/permissions`, request)
      : api.DELETE(`${SERVICE_ACCOUNT_PATH}/relationships/permissions`, request),
  );
}
