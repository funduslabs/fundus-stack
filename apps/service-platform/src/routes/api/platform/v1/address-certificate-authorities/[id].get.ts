import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { addressCertificateAuthorityPathSchema } from "../../../../../modules/registry/schemas/addressCertificateAuthorityPathSchema.ts";
import { addressCertificateAuthoritiesDocumentSchema } from "../../../../../modules/registry/schemas/addressCertificateAuthoritiesDocumentSchema.ts";
import { getAddressCertificateAuthorityHandler } from "../../../../../modules/registry/services/getAddressCertificateAuthorityHandler.ts";
import { getAddressCertificateAuthorityQuerySchema } from "../../../../../modules/registry/schemas/getAddressCertificateAuthorityQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getAddressCertificateAuthority",
    tags: ["address-certificate-authorities"],
    summary: "Get the certificate authority of an address, registered by the calling service",
    description:
      "Only with the credential of a service (403). An entry of another service or of another organization is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[address-certificate-authorities]", in: "query", schema: { type: "string" } },
    ],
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
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
  },
});

/** `GET /address-certificate-authorities/{id}`: Get the certificate authority of an address, registered by the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getAddressCertificateAuthority",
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
    const query = await readValidatedQuery(event, { schema: getAddressCertificateAuthorityQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getAddressCertificateAuthorityHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
