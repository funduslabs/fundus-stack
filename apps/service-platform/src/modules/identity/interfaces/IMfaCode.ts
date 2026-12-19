import type { z } from "zod";
import type { reauthenticateCurrentSessionRequestBodySchema } from "../schemas/reauthenticateCurrentSessionRequestBodySchema.ts";

/**
 * An authenticator code or a recovery code, exactly one of them: the
 * attributes of a reauthentication or an MFA sign-in step.
 */
export interface IMfaCode extends Readonly<
  z.infer<typeof reauthenticateCurrentSessionRequestBodySchema>["data"]["attributes"]
> {}
