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
import { revealSecretHandler } from "../../../../../../modules/secrets/services/revealSecretHandler.ts";
import { revealSecretPathSchema } from "../../../../../../modules/secrets/schemas/revealSecretPathSchema.ts";
import { revealSecretResponse200Schema } from "../../../../../../modules/secrets/schemas/revealSecretResponse200Schema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "revealSecret",
    tags: ["secrets"],
    summary: "Show the value of a secret",
    description:
      "Needs the right `reveal` on its folder, which `platform.manage_secrets` does not include. For people only: a service account, and a service that acts for a user, is 403 `person_required`. The value is in `meta.secret`. Every call emits an event, stored before the value is sent.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: {
              allOf: [
                { $ref: "#/components/schemas/SecretsDocument" },
                {
                  type: "object",
                  required: ["meta"],
                  properties: { meta: { $ref: "#/components/schemas/SecretValueMeta" } },
                },
              ],
            },
          },
        },
        headers: {
          ETag: { $ref: "#/components/headers/ETag" },
          "Cache-Control": { $ref: "#/components/headers/NoStore" },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "secrets/secret#reveal",
    "x-fundus-events": ["platform.secret.revealed"],
  },
});

/** `POST /secrets/{id}/reveal`: shows the value of a secret to a person. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "revealSecret", security: [["productJwt"]] }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: revealSecretResponse200Schema,
        headers: ["ETag", "Cache-Control"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, revealSecretPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await revealSecretHandler(context.value, {
      path: path.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
