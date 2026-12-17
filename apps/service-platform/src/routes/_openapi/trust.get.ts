import { defineHandler, defineRouteMeta } from "nitro";
import { answerNotFound } from "../../services/answerNotFound.ts";

// The OpenAPI components only the operations of the module `trust` use
// (see `components.get.ts`); zod twins in `src/modules/trust/schemas/`.
defineRouteMeta({
  openAPI: {
    tags: ["internal"],
    summary: "Carrier of the OpenAPI components of the module trust; always 404",
    $global: {
      components: {
        schemas: {
          CertificateAuthoritiesAttributes: {
            type: "object",
            properties: {
              certificate: {
                type: "string",
                description: "The self-signed certificate of the authority as PEM.",
                readOnly: true,
              },
              subject: { type: "string", description: "The subject of the certificate.", readOnly: true },
              fingerprintSha256: {
                type: "string",
                description: "The SHA-256 fingerprint of the certificate, as colon-separated hex.",
                readOnly: true,
              },
              validFrom: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              validUntil: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          CertificateAuthorities: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "certificate-authorities" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/CertificateAuthoritiesAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          CertificateAuthoritiesDocument: {
            type: "object",
            required: ["data"],
            properties: { data: { $ref: "#/components/schemas/CertificateAuthorities" } },
          },
        },
      },
    },
  },
});

/** Answers like an unknown path: this route only carries the components above. */
export default defineHandler(answerNotFound);
