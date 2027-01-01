import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { addressCertificateAuthorityPathSchema } from "../../../../../modules/registry/schemas/addressCertificateAuthorityPathSchema.ts";
import { addressCertificateAuthoritiesDocumentSchema } from "../../../../../modules/registry/schemas/addressCertificateAuthoritiesDocumentSchema.ts";
import { addressCertificateAuthoritiesUpdateDocumentSchema } from "../../../../../modules/registry/schemas/addressCertificateAuthoritiesUpdateDocumentSchema.ts";
import { updateAddressCertificateAuthorityHandler } from "../../../../../modules/registry/services/updateAddressCertificateAuthorityHandler.ts";
import { updateAddressCertificateAuthorityHeadersSchema } from "../../../../../modules/registry/schemas/updateAddressCertificateAuthorityHeadersSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateAddressCertificateAuthority",
    tags: ["address-certificate-authorities"],
    summary: "Change the certificate authority of an address, or block it, registered by the calling service",
    description:
      "Changes `certificateAuthority` (`null` for the public ones) and `isBlocked`, with which the proxy refuses every call of the organization to the origin or makes them again; the origin never changes. The proxy takes the change with the next call. The authority follows the rules of registering one (422). Only with the credential of a service (403); an entry of another service is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/AddressCertificateAuthoritiesUpdateDocument" },
        },
      },
    },
    responses: {
      "200": {
        description: "OK",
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
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.address_certificate_authority.updated"],
  },
});

/** `PATCH /address-certificate-authorities/{id}`: Change the certificate authority of an address, registered by the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateAddressCertificateAuthority",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: addressCertificateAuthoritiesDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, addressCertificateAuthorityPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, updateAddressCertificateAuthorityHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: addressCertificateAuthoritiesUpdateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await updateAddressCertificateAuthorityHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
