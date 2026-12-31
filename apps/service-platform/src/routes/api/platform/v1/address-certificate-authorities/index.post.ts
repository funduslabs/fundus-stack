import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { createAddressCertificateAuthorityHandler } from "../../../../../modules/registry/services/createAddressCertificateAuthorityHandler.ts";
import { createAddressCertificateAuthorityHeadersSchema } from "../../../../../modules/registry/schemas/createAddressCertificateAuthorityHeadersSchema.ts";
import { addressCertificateAuthoritiesCreateDocumentSchema } from "../../../../../modules/registry/schemas/addressCertificateAuthoritiesCreateDocumentSchema.ts";
import { addressCertificateAuthoritiesDocumentSchema } from "../../../../../modules/registry/schemas/addressCertificateAuthoritiesDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createAddressCertificateAuthority",
    tags: ["address-certificate-authorities"],
    summary: "Register an address and the certificate authority of its server",
    description:
      "Registers the certificate authority that issued the server certificate of an `https` origin (scheme, host and port) outside the installation. For calls of this organization to exactly this origin, whichever service makes them, the proxy then checks the certificate and the host name against this authority instead of the public ones; another port, another host, a redirect and another organization get nothing from it. With `certificateAuthority` `null` the public ones count. With `isBlocked` `true` the proxy refuses every call of this organization to the origin with `outbound_address_blocked`, whatever certificate its server has. The address guard of the proxy applies unchanged. The entry belongs to the service whose credential makes the call (client credentials grant, `audience` `platform`); any other credential is 403, and while the organization has the product of that service disabled, the origin is blocked. An origin has one entry per organization: a second one is 409 `conflict`, whichever service registered the first. `origin` must be an `https` URL without user name, password, path, query or fragment, and never changes; `certificateAuthority` must be `null` or the PEM of certificate authorities that have not expired. Otherwise 422 with `source.pointer`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/AddressCertificateAuthoritiesCreateDocument" },
        },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/AddressCertificateAuthoritiesDocument" },
          },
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
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.address_certificate_authority.created"],
  },
});

/** `POST /address-certificate-authorities`: Register the certificate authority of an address. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createAddressCertificateAuthority",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: addressCertificateAuthoritiesDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createAddressCertificateAuthorityHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: addressCertificateAuthoritiesCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createAddressCertificateAuthorityHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
