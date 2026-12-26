import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { deleteSecretFolderHandler } from "../../../../../modules/secrets/services/deleteSecretFolderHandler.ts";
import { deleteSecretFolderPathSchema } from "../../../../../modules/secrets/schemas/deleteSecretFolderPathSchema.ts";
import { deleteSecretFolderHeadersSchema } from "../../../../../modules/secrets/schemas/deleteSecretFolderHeadersSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteSecretFolder",
    tags: ["secrets"],
    summary: "Delete an empty folder",
    description:
      "Needs the right `manage` on the folder. While a service uses a secret in the folder or below, it is 409 `secret_in_use`, with the consumers in `meta.consumers` of the error; a folder with folders or secrets in it is 409 `secret_folder_not_empty`, the root folder 409 `conflict`. The rights given on the folder go with it.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/folder#manage",
    "x-fundus-events": ["platform.secret_folder.deleted"],
  },
});

/** `DELETE /secret-folders/{id}`: deletes an empty folder. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "deleteSecretFolder", security: [["productJwt"]] }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, deleteSecretFolderPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, deleteSecretFolderHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await deleteSecretFolderHandler(context.value, {
      path: path.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
