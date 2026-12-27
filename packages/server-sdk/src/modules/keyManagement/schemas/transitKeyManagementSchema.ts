import { z } from "zod";

/** zod schema of a master key in the transit engine of OpenBao or HashiCorp Vault. */
export const transitKeyManagementSchema: z.ZodObject<{
  type: z.ZodLiteral<"transit">;
  address: z.ZodURL;
  mount: z.ZodDefault<z.ZodString>;
  key: z.ZodString;
  token: z.ZodOptional<z.ZodString>;
  tokenFile: z.ZodOptional<z.ZodString>;
  namespace: z.ZodOptional<z.ZodString>;
}> = z.object({
  /** Discriminator. */
  type: z.literal("transit"),
  /** Base URL of the server, e.g. `https://openbao:8200`. */
  address: z.url({ protocol: /^https?$/u }),
  /** Mount of the transit engine. */
  mount: z.string().min(1).default("transit"),
  /** Name of the transit key (type `aes256-gcm96`). */
  key: z.string().min(1),
  /** A token; a reference such as `${env:NAME}`. Give this or `tokenFile`. */
  token: z.string().min(1).optional(),
  /** A file with the token, read for every request, as written by an agent. */
  tokenFile: z.string().min(1).optional(),
  /** Namespace, where the server has them. */
  namespace: z.string().min(1).optional(),
});
