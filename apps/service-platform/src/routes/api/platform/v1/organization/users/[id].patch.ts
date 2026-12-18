import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { updateUserHandler } from "../../../../../../modules/directory/services/updateUserHandler.ts";
import { updateUserHeadersSchema } from "../../../../../../modules/directory/schemas/updateUserHeadersSchema.ts";
import { updateUserPathSchema } from "../../../../../../modules/directory/schemas/updateUserPathSchema.ts";
import { usersUpdateDocumentSchema } from "../../../../../../modules/directory/schemas/usersUpdateDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { usersDocumentSchema } from "../../../../../../schemas/usersDocumentSchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateUser",
    tags: ["users"],
    summary: "Update a user, deactivate or reactivate",
    description:
      "`status: deactivated` revokes the user's sessions, tokens and consents at once. Service accounts they own follow `settings.serviceAccounts.onOwnerDeactivated`. A user with `managedBy` set is maintained by that connector: changing `email`, `displayName`, `status` or `externalId` is 409 `managed_externally` with `source.pointer` on the field; `locale` and `breakGlass` stay editable. Admins release a user from the connector with `managedBy: null`; setting a connector is reserved for the connector itself (403). To lock a managed user out at once, revoke its sessions (`DELETE /organization/users/{id}/sessions`) and tokens.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/UsersUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/UsersDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_users",
    "x-fundus-events": ["platform.user.updated", "platform.user.deactivated", "platform.user.reactivated"],
  },
});

/** `PATCH /organization/users/{id}`: Update a user, deactivate or reactivate. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateUser",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: usersDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, updateUserPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateUserHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: usersUpdateDocumentSchema,
    });
    return updateUserHandler(orThrowHttpError(readRequestContext(event)), { path, headers, body });
  },
});
