import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { createLocalModuleHandler } from "../../../../../../modules/registry/services/createLocalModuleHandler.ts";
import { createLocalModuleHeadersSchema } from "../../../../../../modules/registry/schemas/createLocalModuleHeadersSchema.ts";
import { localModulesCreateDocumentSchema } from "../../../../../../modules/registry/schemas/localModulesCreateDocumentSchema.ts";
import { localModulesDocumentSchema } from "../../../../../../modules/registry/schemas/localModulesDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createLocalModule",
    tags: ["local-modules"],
    summary: "Enter a local module",
    description:
      "Enters a module the signed-in user runs on their own machine. `slug` names the module it replaces or a new one and is unique for the user (409 `local_module_slug_taken`); it never changes. `url` must have the scheme http or https, the host `localhost` or `127.0.0.1`, a port and no path, user name, password, query or fragment, otherwise 422 with `source.pointer`. The browser loads the module directly from this address, only for this user, and the gateway adds the address to the Content Security Policy of the host page. Needs `platform.develop_modules`, which only the owner holds until an organization assigns it.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/LocalModulesCreateDocument" },
        },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/LocalModulesDocument" } },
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
    "x-fundus-permission": "platform.develop_modules",
    "x-fundus-events": [],
  },
});

/** `POST /auth/local-modules`: Register a local module. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createLocalModule",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: localModulesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createLocalModuleHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: localModulesCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createLocalModuleHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
