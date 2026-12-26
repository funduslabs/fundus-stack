import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { resendCodeSignInHandler } from "../../../../../../../modules/identity/services/resendCodeSignInHandler.ts";
import { resendCodeSignInHeadersSchema } from "../../../../../../../modules/identity/schemas/resendCodeSignInHeadersSchema.ts";
import { resendCodeSignInPathSchema } from "../../../../../../../modules/identity/schemas/resendCodeSignInPathSchema.ts";
import { signInsDocumentSchema } from "../../../../../../../modules/identity/schemas/signInsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "resendCodeSignIn",
    tags: ["auth"],
    summary: "Send a new email code",
    description:
      "Only in `code_sent` (409 otherwise). Sends a new 6-digit code; the previous code stops working and `expiresAt` restarts at 10 minutes. `attemptsRemaining` is not reset, so resending does not buy guesses. At most 3 resends per sign-in and one every 30 seconds (`resendAvailableAt`; 429 with `Retry-After` before). Answers like `POST /auth/sign-ins`, whether or not the address can sign in. Bound to the browser that started the sign-in. For `principalType: operator` the same operation works on the operator address.",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IdempotencyKey" }],
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SignInsDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [],
    "x-fundus-events": [],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "public",
  },
});

/** `POST /auth/sign-ins/{id}/resend-code`: Send a new email code. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "resendCodeSignIn",
      security: [],
    }),
    idempotency(),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: signInsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, resendCodeSignInPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, resendCodeSignInHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await resendCodeSignInHandler(context.value, { path: path.value, headers: headers.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
