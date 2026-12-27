import type { z } from "zod";
import type { tokenResponseSchema } from "../schemas/tokenResponseSchema.ts";

/**
 * A successful token response (RFC 6749 §5.1), checked (`tokenResponseSchema`).
 */
export interface ITokenResponse extends Readonly<z.infer<typeof tokenResponseSchema>> {}
