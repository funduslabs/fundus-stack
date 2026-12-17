import { z } from "zod";

/** Authenticator apps (TOTP). */
export const mfaConfigSchema = z
  .object({
    /** Issuer shown in authenticator apps. */
    issuer: z.string().min(1).default("Fundus"),
    /** Removed: the authenticator secrets are encrypted with the data keys of `keyManagement`. */
    encryptionKeys: z
      .never({ error: "platform.mfa.encryptionKeys is gone: set platform.keyManagement." })
      .optional(),
  })
  .prefault({});
