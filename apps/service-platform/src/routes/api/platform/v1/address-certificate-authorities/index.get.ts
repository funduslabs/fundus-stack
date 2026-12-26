import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { addressCertificateAuthoritiesListDocumentSchema } from "../../../../../modules/registry/schemas/addressCertificateAuthoritiesListDocumentSchema.ts";
import { listAddressCertificateAuthoritiesHandler } from "../../../../../modules/registry/services/listAddressCertificateAuthoritiesHandler.ts";
import { listAddressCertificateAuthoritiesQuerySchema } from "../../../../../modules/registry/schemas/listAddressCertificateAuthoritiesQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listAddressCertificateAuthorities",
    tags: ["address-certificate-authorities"],
    summary: "List the certificate authorities of addresses, registered by the calling service",
    description:
      "The entries the calling service registered in the organization; those of other services are not listed. Only with the credential of a service (403). Default order: by origin.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `origin`, `createdAt`.",
      },
      { name: "fields[address-certificate-authorities]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/AddressCertificateAuthoritiesListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
  },
});

/** `GET /address-certificate-authorities`: List the certificate authorities of addresses, registered by the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listAddressCertificateAuthorities",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: addressCertificateAuthoritiesListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listAddressCertificateAuthoritiesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listAddressCertificateAuthoritiesHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
