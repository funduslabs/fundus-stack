import { z } from "zod";
import type { components } from "../../../generated/v1.ts";

/** zod schema of the public JSON Web Key of a `key` credential; members it does not name are kept. */
export const publicJwkSchema: z.ZodType<components["schemas"]["PublicJwk"]> = z.looseObject({
  kty: z.enum(["RSA", "EC"]),
  kid: z.string().exactOptional(),
  use: z.string().exactOptional(),
  alg: z.string().exactOptional(),
  n: z.string().exactOptional(),
  e: z.string().exactOptional(),
  crv: z.string().exactOptional(),
  x: z.string().exactOptional(),
  y: z.string().exactOptional(),
});
