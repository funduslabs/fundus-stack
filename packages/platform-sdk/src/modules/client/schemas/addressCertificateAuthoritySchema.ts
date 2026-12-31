import { z } from "zod";
import type { IAddressCertificateAuthority } from "../interfaces/IAddressCertificateAuthority.ts";

/** zod schema of an `address-certificate-authorities` resource: its attributes with `id`. */
export const addressCertificateAuthoritySchema: z.ZodType<IAddressCertificateAuthority> = z.object({
  id: z.string(),
  service: z.string().exactOptional(),
  origin: z.string().exactOptional(),
  certificateAuthority: z.string().nullable().exactOptional(),
  isBlocked: z.boolean().exactOptional(),
  createdAt: z.string().exactOptional(),
  updatedAt: z.string().exactOptional(),
});
