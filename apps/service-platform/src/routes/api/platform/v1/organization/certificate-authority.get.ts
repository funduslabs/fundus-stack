import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { certificateAuthoritiesDocumentSchema } from "../../../../../modules/trust/schemas/certificateAuthoritiesDocumentSchema.ts";
import { getCertificateAuthorityHandler } from "../../../../../modules/trust/services/getCertificateAuthorityHandler.ts";
import { getCertificateAuthorityQuerySchema } from "../../../../../modules/trust/schemas/getCertificateAuthorityQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getCertificateAuthority",
    tags: ["certificate-authority"],
    summary: "Get the certificate authority of your organization",
    description:
      "The certificate of the organization's own authority, which signs the client certificates the gateway presents to the organization's customer services and customer modules. Their servers trust it, and only it, for client certificates. The private key never leaves the platform and is no part of the answer.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ name: "fields[certificate-authorities]", in: "query", schema: { type: "string" } }],
    responses: {
      "200": {
        description: "OK",
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/CertificateAuthoritiesDocument" },
          },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.view_directory",
  },
});

/** `GET /organization/certificate-authority`: the certificate of the organization's authority. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getCertificateAuthority",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: certificateAuthoritiesDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: getCertificateAuthorityQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getCertificateAuthorityHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
