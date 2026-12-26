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
import { getSignInHandler } from "../../../../../../modules/identity/services/getSignInHandler.ts";
import { getSignInPathSchema } from "../../../../../../modules/identity/schemas/getSignInPathSchema.ts";
import { getSignInQuerySchema } from "../../../../../../modules/identity/schemas/getSignInQuerySchema.ts";
import { signInsDocumentSchema } from "../../../../../../modules/identity/schemas/signInsDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getSignIn",
    tags: ["auth"],
    summary: "Get the state of a sign-in",
    description:
      "Lets the login screen resume after a reload: `status`, `attemptsRemaining`, `expiresAt` and `resendAvailableAt`. Only the browser that started the sign-in reads it (interaction cookie); any other client gets 404. Before the email code is verified the state reveals nothing about the address: an address that cannot sign in shows the same `code_sent`. For `principalType: operator` the same operation reads an operator sign-in on the operator address.",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[sign-ins]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SignInsDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "public",
  },
});

/** `GET /auth/sign-ins/{id}`: Get the state of a sign-in. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getSignIn",
      security: [],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: signInsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getSignInPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getSignInQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getSignInHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
