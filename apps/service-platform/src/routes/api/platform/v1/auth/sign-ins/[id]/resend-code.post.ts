import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
} from "../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  idempotency,
  operationMiddleware,
  operationResponses,
} from "../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../http/readRequestContext.ts";
import {
  resendSignInCodeHandler,
  resendSignInCodeHeadersSchema,
  resendSignInCodePathSchema,
  signInsDocumentSchema,
} from "../../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../../shared/schemas/emptyQuerySchema.ts";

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
      servers: ["tenantHost", "operatorHost"],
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
    return resendSignInCodeHandler(readRequestContext(event), { path, headers });
  },
});
