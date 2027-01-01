import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { deleteAddressCertificateAuthorityHandler } from "../../../../../modules/registry/services/deleteAddressCertificateAuthorityHandler.ts";
import { deleteAddressCertificateAuthorityHeadersSchema } from "../../../../../modules/registry/schemas/deleteAddressCertificateAuthorityHeadersSchema.ts";
import { addressCertificateAuthorityPathSchema } from "../../../../../modules/registry/schemas/addressCertificateAuthorityPathSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteAddressCertificateAuthority",
    tags: ["address-certificate-authorities"],
    summary: "Delete the certificate authority of an address, registered by the calling service",
    description:
      "The proxy trusts the authority no longer from the next call on; the server of the address then needs a certificate of a public authority, and a blocked address can be called again. Only with the credential of a service (403); an entry of another service is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.address_certificate_authority.deleted"],
  },
});

/** `DELETE /address-certificate-authorities/{id}`: Delete the certificate authority of an address, registered by the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteAddressCertificateAuthority",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, addressCertificateAuthorityPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, deleteAddressCertificateAuthorityHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await deleteAddressCertificateAuthorityHandler(context.value, {
      path: path.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});
