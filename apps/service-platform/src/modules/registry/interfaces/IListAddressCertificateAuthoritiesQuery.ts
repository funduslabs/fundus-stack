import type { z } from "zod";
import type { listAddressCertificateAuthoritiesQuerySchema } from "../schemas/listAddressCertificateAuthoritiesQuerySchema.ts";

/**
 * The validated query parameters of `listAddressCertificateAuthorities`.
 */
export type IListAddressCertificateAuthoritiesQuery = z.infer<
  typeof listAddressCertificateAuthoritiesQuerySchema
>;
