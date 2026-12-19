import { z } from "zod";

/**
 * zod schema of a key ring as written in `fundus.config.yaml`, after
 * `${env:…}` and `${file:…}` references are resolved. `keyRingSchema`
 * checks the keys and turns it into a key ring.
 */
export const keyRingConfigSchema: z.ZodObject<{
  active: z.ZodString;
  keys: z.ZodRecord<z.ZodString, z.ZodString>;
}> = z.object({
  /** Id of the key that encrypts; must be one of `keys`. */
  active: z.string().min(1),
  /**
   * Every key by id: base64 of 32 random bytes (`openssl rand -base64 32`).
   * Ids are 1 to 64 letters, digits, `_` or `-`.
   */
  keys: z.record(z.string(), z.string()),
});
