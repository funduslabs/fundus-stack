import { durationSchema } from "../../config/schemas/durationSchema.ts";
import { z } from "zod";

/**
 * zod schema of the TLS files of a service in `fundus.config.yaml`: its
 * certificate, the private key of it and the authority it trusts for its
 * peers, as file paths, such as the keys `tls.crt`, `tls.key` and `ca.crt`
 * of a Secret that cert-manager renews. The files are read again when they
 * change, at most once every `reloadInterval`.
 */
export const tlsFilesSchema: z.ZodObject<{
  certificateFile: z.ZodString;
  privateKeyFile: z.ZodString;
  authorityFile: z.ZodString;
  reloadInterval: z.ZodPrefault<z.ZodPipe<z.ZodString, z.ZodTransform<number, string>>>;
}> = z.object({
  /** The certificate of the service as PEM, optionally followed by intermediate certificates. */
  certificateFile: z.string().min(1),
  /** The private key of the certificate as PEM. */
  privateKeyFile: z.string().min(1),
  /** The authorities the service trusts for the certificates of its peers, as PEM. */
  authorityFile: z.string().min(1),
  /** How often the files are checked for a change. */
  reloadInterval: durationSchema.prefault("1m"),
});
