import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { listSecretBindingsHandler } from "../../../../../modules/secrets/services/listSecretBindingsHandler.ts";
import { listSecretBindingsQuerySchema } from "../../../../../modules/secrets/schemas/listSecretBindingsQuerySchema.ts";
import { secretBindingsListDocumentSchema } from "../../../../../modules/secrets/schemas/secretBindingsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listSecretBindings",
    tags: ["secrets"],
    summary: "List which service uses which secret",
    description:
      "A service sees its own bindings, everybody else those of the secrets they hold a right on. Default order: oldest first.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[secret]",
        in: "query",
        schema: { type: "string" },
        description: "Ids of secrets, comma-separated.",
      },
      {
        name: "filter[reference]",
        in: "query",
        schema: { type: "string", examples: ["secret://payments/DB_PASSWORD"] },
        description:
          "References of secrets, comma-separated, of the internal store and of sources. `filter[secret]` never matches a secret of a source, which has no stored id.",
      },
      {
        name: "filter[consumer]",
        in: "query",
        schema: { type: "string" },
        description:
          "Service accounts, comma-separated: the slug of a service, or the id of a customer service's account.",
      },
      {
        name: "filter[object]",
        in: "query",
        schema: { type: "string" },
        description: "Objects of the service, comma-separated, such as `mcp_gateway/server:123`.",
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `createdAt`.",
      },
      { name: "fields[secret-bindings]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretBindingsListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/binding#view",
  },
});

/** `GET /secret-bindings`: lists which service uses which secret. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "listSecretBindings", security: [["productJwt"]] }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: secretBindingsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listSecretBindingsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await listSecretBindingsHandler(context.value, {
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
