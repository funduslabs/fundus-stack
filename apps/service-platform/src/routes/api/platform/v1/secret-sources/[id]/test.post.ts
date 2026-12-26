import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { testSecretSourceHandler } from "../../../../../../modules/secrets/services/testSecretSourceHandler.ts";
import { testSecretSourcePathSchema } from "../../../../../../modules/secrets/schemas/testSecretSourcePathSchema.ts";
import { secretSourcesDocumentSchema } from "../../../../../../modules/secrets/schemas/secretSourcesDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "testSecretSource",
    tags: ["secrets"],
    summary: "Test the connection to a secret source",
    description:
      "Asks the source for its status with a JWT of the platform, as every read does. `meta.state` says what the source answered just now: `ok` with the version of the contract, `unavailable`, `unauthorized` (it refused the platform) or `incompatible`. The answer is 200 whatever the source says. In a demo it is 403 `feature_off_in_demo`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SecretSourcesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_secrets",
    "x-fundus-events": [],
  },
});

/** `POST /secret-sources/{id}/test`: asks a secret source for its status. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "testSecretSource", security: [["productJwt"]] }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: secretSourcesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, testSecretSourcePathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await testSecretSourceHandler(context.value, {
      path: path.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
