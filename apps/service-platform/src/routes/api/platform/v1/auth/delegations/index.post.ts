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
import { createDelegationHandler } from "../../../../../../modules/identity/services/createDelegationHandler.ts";
import { createDelegationHeadersSchema } from "../../../../../../modules/identity/schemas/createDelegationHeadersSchema.ts";
import { delegationsCreateDocumentSchema } from "../../../../../../modules/identity/schemas/delegationsCreateDocumentSchema.ts";
import { delegationsDocumentSchema } from "../../../../../../modules/identity/schemas/delegationsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createDelegation",
    tags: ["delegations"],
    summary: "Let a service act for you outside a request",
    description:
      "The `service` may then get a JWT for you with the `jwt-bearer` grant at `/auth/oauth/token` (policy § 9.7 (2)), for each of the `receivers` (`platform` or other services), until `expiresAt`. It works in your name, with your permissions; `act` in its JWTs names it. The delegation is a SpiceDB relationship, written before the answer.\n\nBounded: `service` must be a service of the installation that the organization has enabled, every receiver `platform` or another such service, and `expiresAt` in the future and at most 90 days away (422 otherwise). One delegation per service: a second one is 409 while the first has not expired (revoke it first). The session must be confirmed within the last 10 minutes (403 `reauthentication_required`, see `POST /auth/sessions/current/reauthenticate`), so a hijacked session cannot hand your rights to a service. Only a session of yours creates one: no service, not even one acting for you, can grant itself a delegation.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/DelegationsCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/DelegationsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/ReauthenticationRequired" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.delegation.created"],
  },
});

/** `POST /auth/delegations`: Let a service act for you outside a request. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createDelegation",
      security: [["sessionCookie"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: delegationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createDelegationHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: delegationsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createDelegationHandler(context.value, { headers: headers.value, body: body.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
