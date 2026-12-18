import { jsonApiAccept, listQuery, signalOption } from "@fundusstack/api-client";
import { SERVICE_ACCOUNT_PATH } from "../constants/SERVICE_ACCOUNT_PATH.ts";
import { jsonApiContent } from "../http/jsonApiContent.ts";
import { listOperations } from "../http/listOperations.ts";
import { readLinkage } from "../http/readLinkage.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { requireId } from "../http/requireId.ts";
import { sendWithoutContent } from "../http/sendWithoutContent.ts";
import { toServiceAccount } from "../http/toServiceAccount.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { ServiceAccountsResource } from "../interfaces/ServiceAccountsResource.ts";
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
 */
export function createServiceAccountsResource(api: PlatformApi): ServiceAccountsResource {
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
      const etag = await serviceAccountEtagOf(api, serviceAccount);
      if (!etag.isOk) return etag;
      return serviceAccountOf(
        await readServiceAccount(
          () =>
            api.PATCH(SERVICE_ACCOUNT_PATH, {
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
      const etag = await serviceAccountEtagOf(api, serviceAccount);
      if (!etag.isOk) return etag;
      return sendWithoutContent(() =>
        api.DELETE(SERVICE_ACCOUNT_PATH, {
          params: { path: { id: id.value }, header: { "If-Match": etag.value } },
          headers: jsonApiAccept,
        }),
      );
    },
    credentials: createServiceAccountCredentialsResource(api),
    roles: (id, options) =>
      readLinkage((after) => serviceAccountRolesPage(api, { id, input: options, after })),
    rolesPage: (id, input) => serviceAccountRolesPage(api, { id, input, after: input?.after }),
    addRoles: async ({ serviceAccountId, ids }) => {
      const checkedServiceAccountId = requireId(serviceAccountId, "service account");
      if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
      const linkage = roleLinkage(ids);
      if (!linkage.isOk) return linkage;
      return sendWithoutContent(() =>
        api.POST(`${SERVICE_ACCOUNT_PATH}/relationships/roles`, {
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
        api.DELETE(`${SERVICE_ACCOUNT_PATH}/relationships/roles`, {
          params: { path: { id: checkedServiceAccountId.value } },
          headers: jsonApiContent,
          body: { data: linkage.value },
        }),
      );
    },
    permissions: (id, options) =>
      readLinkage((after) => serviceAccountPermissionsPage(api, { id, input: options, after })),
    permissionsPage: (id, input) => serviceAccountPermissionsPage(api, { id, input, after: input?.after }),
    addPermissions: async ({ serviceAccountId, ids }) => {
      const checkedServiceAccountId = requireId(serviceAccountId, "service account");
      if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
      const linkage = permissionLinkage(ids);
      if (!linkage.isOk) return linkage;
      return sendWithoutContent(() =>
        api.POST(`${SERVICE_ACCOUNT_PATH}/relationships/permissions`, {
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
        api.DELETE(`${SERVICE_ACCOUNT_PATH}/relationships/permissions`, {
          params: { path: { id: checkedServiceAccountId.value } },
          headers: jsonApiContent,
          body: { data: linkage.value },
        }),
      );
    },
  };
}
