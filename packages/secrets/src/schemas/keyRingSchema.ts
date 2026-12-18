import { z } from "zod";
import { createKeyRing } from "../services/createKeyRing.ts";
import { keyRingProblemsOf } from "../services/keyRingProblemsOf.ts";
import type { IKeyRing } from "../interfaces/IKeyRing.ts";

/**
 * zod schema for a key ring in `fundus.config.yaml`: the id of the active
 * key and every key by id, each a reference such as `${env:NAME}`. The
 * parsed value is a `KeyRing`.
 *
 * ```yaml
 * encryptionKeys:
 *   active: k2
 *   keys:
 *     k2: ${env:ENCRYPTION_KEY_K2}
 *     k1: ${file:/run/secrets/encryption-key-k1}
 * ```
 */
export const keyRingSchema: z.ZodPipe<
  z.ZodObject<{
    active: z.ZodString;
    keys: z.ZodRecord<z.ZodString, z.ZodString>;
  }>,
  z.ZodTransform<
    IKeyRing,
    {
      active: string;
      keys: Record<string, string>;
    }
  >
> = z
  .object({
    active: z.string().min(1),
    keys: z.record(z.string(), z.string()),
  })
  .transform((config, context) => {
    const problems = keyRingProblemsOf(config);
    for (const problem of problems) {
      context.addIssue({ code: "custom", path: [...problem.path], message: problem.message });
    }
    if (problems.length > 0) return z.NEVER;
    // The problems above are those createKeyRing refuses, so it succeeds here.
    const keyRing = createKeyRing(config);
    return keyRing.isOk ? keyRing.value : z.NEVER;
  });
