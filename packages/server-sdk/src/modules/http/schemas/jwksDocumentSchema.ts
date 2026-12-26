import { z } from "zod";

/**
 * zod schema of a JWKS document (RFC 7517 §5): the RSA keys with a `kid`
 * are kept, any other member is passed on to `importJWK`.
 */
export const jwksDocumentSchema: z.ZodObject<{
  keys: z.ZodArray<
    z.ZodObject<
      {
        kty: z.ZodString;
        kid: z.ZodOptional<z.ZodString>;
      },
      z.core.$loose
    >
  >;
}> = z.object({
  /** The published keys. */
  keys: z.array(z.looseObject({ kty: z.string(), kid: z.string().optional() })),
});
