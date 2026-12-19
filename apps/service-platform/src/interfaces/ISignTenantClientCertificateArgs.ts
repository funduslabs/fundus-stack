import type { z } from "zod";
import type { signTenantClientCertificateRequestSchema } from "../schemas/signTenantClientCertificateRequestSchema.ts";

/** What `signTenantClientCertificate` signs (`signTenantClientCertificateRequestSchema`). */
export interface ISignTenantClientCertificateArgs extends Readonly<
  z.infer<typeof signTenantClientCertificateRequestSchema>
> {}
