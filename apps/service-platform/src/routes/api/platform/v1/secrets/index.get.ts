import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { listSecretsHandler } from "../../../../../modules/secrets/services/listSecretsHandler.ts";
import { listSecretsQuerySchema } from "../../../../../modules/secrets/schemas/listSecretsQuerySchema.ts";
import { secretsListDocumentSchema } from "../../../../../modules/secrets/schemas/secretsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listSecrets",
    tags: ["secrets"],
    summary: "Search secrets",
    description:
      "The secrets on which the caller holds the right of `filter[right]`, never their values. `filter[right]=use` lists what the caller may bind to a service. Default order: by `name`. Lists and `filter[search]` cover the internal store. When `filter[path]` names one path at or below a folder that a secret source backs, the source answers, in its order: `filter[name]` works with it, `filter[search]`, a second path and `page[before]` are 400, and the `id` of such a secret is stable but cannot be read by. A source that refuses the platform or breaks the contract is 502 `secret_source_auth_failed` or `secret_source_rejected`, one that cannot be reached 503 `secret_source_unavailable`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[path]",
        in: "query",
        schema: { type: "string" },
        description: "Exact paths of folders, comma-separated.",
      },
      {
        name: "filter[name]",
        in: "query",
        schema: { type: "string" },
        description: "Exact names, comma-separated.",
      },
      {
        name: "filter[search]",
        in: "query",
        schema: { type: "string", minLength: 2 },
        description: "Secrets whose name or path contains this text.",
      },
      {
        name: "filter[right]",
        in: "query",
        schema: { allOf: [{ $ref: "#/components/schemas/SecretRight" }], default: "list" },
        description: "Only those on which the caller holds this right; `list` by default.",
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `name`, `createdAt`, `updatedAt`.",
      },
      { name: "fields[secrets]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretsListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
      "502": { $ref: "#/components/responses/SecretSourceFailed" },
      "503": { $ref: "#/components/responses/SecretSourceUnavailable" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/secret#view",
  },
});

/** `GET /secrets`: lists the secrets of the whole tree. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "listSecrets", security: [["productJwt"]] }),
    operationResponses({ "200": { contentType: JSON_API_MEDIA_TYPE, schema: secretsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listSecretsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await listSecretsHandler(context.value, {
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
