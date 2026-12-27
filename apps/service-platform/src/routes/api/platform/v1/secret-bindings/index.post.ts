import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { createSecretBindingHandler } from "../../../../../modules/secrets/services/createSecretBindingHandler.ts";
import { createSecretBindingHeadersSchema } from "../../../../../modules/secrets/schemas/createSecretBindingHeadersSchema.ts";
import { secretBindingsCreateDocumentSchema } from "../../../../../modules/secrets/schemas/secretBindingsCreateDocumentSchema.ts";
import { secretBindingsDocumentSchema } from "../../../../../modules/secrets/schemas/secretBindingsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createSecretBinding",
    tags: ["secrets"],
    summary: "Bind a secret to a service",
    description:
      "Lets a service resolve the secret that `reference` names. Needs the right `use` on that secret. A service binds secrets to itself when an object that needs one is saved, with a JWT that acts for the user (`object`), and the right is that of the user; another `consumer` is 403. A person names the service in `consumer` and binds what its manifest declares (`declaredName`, 422 if it does not). A reference to a secret that does not exist, or that the caller may not see, is 422; a service account that belongs to no service of the organization is 422 `grantee_unknown`; the same binding again, or a second secret for a declared name, is 409 `secret_binding_exists`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretBindingsCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretBindingsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/secret#use",
    "x-fundus-events": ["platform.secret_binding.created"],
  },
});

/** `POST /secret-bindings`: binds a secret to a service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "createSecretBinding", security: [["productJwt"]] }),
    idempotency(),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: secretBindingsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createSecretBindingHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: secretBindingsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await createSecretBindingHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
