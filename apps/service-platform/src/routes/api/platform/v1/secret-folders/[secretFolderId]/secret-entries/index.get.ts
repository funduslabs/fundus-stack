import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { listSecretFolderEntriesHandler } from "../../../../../../../modules/secrets/services/listSecretFolderEntriesHandler.ts";
import { listSecretFolderEntriesPathSchema } from "../../../../../../../modules/secrets/schemas/listSecretFolderEntriesPathSchema.ts";
import { listSecretFolderEntriesQuerySchema } from "../../../../../../../modules/secrets/schemas/listSecretFolderEntriesQuerySchema.ts";
import { secretEntriesListDocumentSchema } from "../../../../../../../modules/secrets/schemas/secretEntriesListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listSecretFolderEntries",
    tags: ["secrets"],
    summary: "Browse the source of a folder",
    description:
      "What is directly at a path of the source that backs the folder, as the source answers now, in its order; the platform stores nothing of it. Needs the right `list` on the folder. An entry whose name no reference can hold has `isBindable` `false`. Pages go forward only: `page[before]` is 400. A folder of the internal store is 409 `conflict`; a path the source does not have 404 `secret_not_found`. A source that refuses the platform or breaks the contract is 502 `secret_source_auth_failed` or `secret_source_rejected`, one that cannot be reached 503 `secret_source_unavailable`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "secretFolderId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[path]",
        in: "query",
        schema: { type: "string", default: "/", examples: ["/db"] },
        description: "The path below the folder, `/` for the folder itself.",
      },
      { name: "fields[secret-entries]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretEntriesListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
      "502": { $ref: "#/components/responses/SecretSourceFailed" },
      "503": { $ref: "#/components/responses/SecretSourceUnavailable" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/folder#view",
  },
});

/** `GET /secret-folders/{secretFolderId}/secret-entries`: lists what a source holds at a path. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "listSecretFolderEntries", security: [["productJwt"]] }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: secretEntriesListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listSecretFolderEntriesPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listSecretFolderEntriesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await listSecretFolderEntriesHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
