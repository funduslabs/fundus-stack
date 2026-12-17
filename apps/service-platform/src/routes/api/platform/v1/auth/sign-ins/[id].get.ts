import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { getSignInHandler } from "../../../../../../modules/identity/handlers/getSignInHandler.ts";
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
      "200": { contentType: jsonApiMediaType, schema: signInsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getSignInPathSchema);
    const query = await readValidatedQuery(event, { schema: getSignInQuerySchema });
    return getSignInHandler(readRequestContext(event), { path, query });
  },
});
