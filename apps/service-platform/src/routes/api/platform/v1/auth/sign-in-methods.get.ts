import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { getSignInMethodsHandler } from "../../../../../modules/identity/services/getSignInMethodsHandler.ts";
import { signInMethodsDocumentSchema } from "../../../../../modules/identity/schemas/signInMethodsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getSignInMethods",
    tags: ["auth"],
    summary: "Get the sign-in methods of this address",
    description:
      "What the sign-in screen offers, without a credential: on the address of an organization the emailed code, whether the organization enforces single sign-on, and its active identity providers with id and name only (`POST /auth/sign-ins` with `method: sso` starts one); on the operator address the emailed code only. The `id` is the organization's.",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SignInMethodsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [],
    "x-fundus-permission": "public",
  },
});

/** `GET /auth/sign-in-methods`: Get the sign-in methods of this address. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "getSignInMethods", security: [] }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: signInMethodsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getSignInMethodsHandler(context.value);
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
