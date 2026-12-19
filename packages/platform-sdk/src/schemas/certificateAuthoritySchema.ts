import { z } from "zod";
import type { ICertificateAuthority } from "../interfaces/ICertificateAuthority.ts";

/** zod schema of a `certificate-authorities` resource: its attributes with `id`. */
export const certificateAuthoritySchema: z.ZodType<ICertificateAuthority> = z.object({
  id: z.string(),
  certificate: z.string().exactOptional(),
  subject: z.string().exactOptional(),
  fingerprintSha256: z.string().exactOptional(),
  validFrom: z.string().exactOptional(),
  validUntil: z.string().exactOptional(),
});
