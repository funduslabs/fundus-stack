import { z } from "zod";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";
import { publicJwkSchema } from "./publicJwkSchema.ts";

/** zod schema of a `service-account-credentials` resource: its attributes with `id`. */
export const serviceAccountCredentialSchema: z.ZodType<IServiceAccountCredential> = z.object({
  id: z.string(),
  kind: z.enum(["secret", "key"]).exactOptional(),
  name: z.string().exactOptional(),
  publicKey: publicJwkSchema.nullable().exactOptional(),
  lastUsedAt: z.string().nullable().exactOptional(),
  createdAt: z.string().exactOptional(),
});
