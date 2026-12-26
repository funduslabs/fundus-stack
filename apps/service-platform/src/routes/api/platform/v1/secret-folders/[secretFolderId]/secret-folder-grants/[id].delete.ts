import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { deleteSecretFolderGrantHandler } from "../../../../../../../modules/secrets/services/deleteSecretFolderGrantHandler.ts";
import { deleteSecretFolderGrantPathSchema } from "../../../../../../../modules/secrets/schemas/deleteSecretFolderGrantPathSchema.ts";
import { deleteSecretFolderGrantHeadersSchema } from "../../../../../../../modules/secrets/schemas/deleteSecretFolderGrantHeadersSchema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteSecretFolderGrant",
    tags: ["secrets"],
    summary: "Take a right on a folder away",
    description:
      "Needs the right `manage` on the folder. A right given on a folder above is 404 here: take it away there.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "secretFolderId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/Id" },
      { $ref: "#/components/parameters/IfMatchWhenSent" },
    ],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-ends-access": true,
    "x-fundus-permission": "secrets/folder#manage",
    "x-fundus-events": ["platform.secret_folder.grant_deleted"],
  },
});

/** `DELETE /secret-folders/{secretFolderId}/secret-folder-grants/{id}`: takes a right on a folder away. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "deleteSecretFolderGrant", security: [["productJwt"]] }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, deleteSecretFolderGrantPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, deleteSecretFolderGrantHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await deleteSecretFolderGrantHandler(context.value, {
      path: path.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
