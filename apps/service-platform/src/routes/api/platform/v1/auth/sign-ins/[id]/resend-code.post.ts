import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { resendSignInCodeHandler } from "../../../../../../../modules/identity/services/resendSignInCodeHandler.ts";
import { resendSignInCodeHeadersSchema } from "../../../../../../../modules/identity/schemas/resendSignInCodeHeadersSchema.ts";
import { resendSignInCodePathSchema } from "../../../../../../../modules/identity/schemas/resendSignInCodePathSchema.ts";
import { signInsDocumentSchema } from "../../../../../../../modules/identity/schemas/signInsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "resendSignInCode",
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
      operationId: "resendSignInCode",
      security: [],
    }),
    idempotency(),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: signInsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, resendSignInCodePathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, resendSignInCodeHeadersSchema);
    return resendSignInCodeHandler(orThrowHttpError(readRequestContext(event)), { path, headers });
  },
});
