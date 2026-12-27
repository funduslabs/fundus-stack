import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { getSecretFolderHandler } from "../../../../../modules/secrets/services/getSecretFolderHandler.ts";
import { getSecretFolderPathSchema } from "../../../../../modules/secrets/schemas/getSecretFolderPathSchema.ts";
import { getSecretFolderQuerySchema } from "../../../../../modules/secrets/schemas/getSecretFolderQuerySchema.ts";
import { getSecretFolderResponse200Schema } from "../../../../../modules/secrets/schemas/getSecretFolderResponse200Schema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getSecretFolder",
    tags: ["secrets"],
    summary: "Read a folder",
    description: "Needs the right `list` on the folder. `meta.rights` holds the caller's rights on it.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[secret-folders]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/SecretFolderDetailsDocument" },
          },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/folder#view",
  },
});

/** `GET /secret-folders/{id}`: reads a folder. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "getSecretFolder", security: [["productJwt"]] }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: getSecretFolderResponse200Schema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getSecretFolderPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getSecretFolderQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getSecretFolderHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
