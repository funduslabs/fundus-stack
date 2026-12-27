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
import { listSecretSourceEntriesHandler } from "../../../../../../../modules/secrets/services/listSecretSourceEntriesHandler.ts";
import { listSecretSourceEntriesPathSchema } from "../../../../../../../modules/secrets/schemas/listSecretSourceEntriesPathSchema.ts";
import { listSecretSourceEntriesQuerySchema } from "../../../../../../../modules/secrets/schemas/listSecretSourceEntriesQuerySchema.ts";
import { secretEntriesListDocumentSchema } from "../../../../../../../modules/secrets/schemas/secretEntriesListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listSecretSourceEntries",
    tags: ["secrets"],
    summary: "Browse a secret source",
    description:
      "What is directly at a path of the source, as it answers now, in its order: to choose the `sourcePath` of a folder before the folder exists. Needs `platform.manage_secrets`. The answer is that of `GET /secret-folders/{secretFolderId}/secret-entries`, but `path` is one of the source and an entry has no `reference`, which only a folder gives it. Pages go forward only: `page[before]` is 400. A path the source does not have is 404 `secret_not_found`. A source that refuses the platform or breaks the contract is 502 `secret_source_auth_failed` or `secret_source_rejected`, one that cannot be reached 503 `secret_source_unavailable`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "secretSourceId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[path]",
        in: "query",
        schema: { type: "string", default: "/", examples: ["/kv"] },
        description: "The path in the source.",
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
      "429": { $ref: "#/components/responses/TooManyRequests" },
      "502": { $ref: "#/components/responses/SecretSourceFailed" },
      "503": { $ref: "#/components/responses/SecretSourceUnavailable" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_secrets",
  },
});

/** `GET /secret-sources/{secretSourceId}/secret-entries`: lists what a source holds at a path. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "listSecretSourceEntries", security: [["productJwt"]] }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: secretEntriesListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listSecretSourceEntriesPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listSecretSourceEntriesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await listSecretSourceEntriesHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
