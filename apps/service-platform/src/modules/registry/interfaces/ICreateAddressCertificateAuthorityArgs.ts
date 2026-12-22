import type { z } from "zod";
import type { addressCertificateAuthoritiesCreateDocumentSchema } from "../schemas/addressCertificateAuthoritiesCreateDocumentSchema.ts";

/**
 * What `POST /address-certificate-authorities` asks for: the attributes of its document.
 */
export interface ICreateAddressCertificateAuthorityArgs extends Readonly<
  z.infer<typeof addressCertificateAuthoritiesCreateDocumentSchema>["data"]["attributes"]
> {}
