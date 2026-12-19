import { z } from "zod";

/**
 * The attributes of `SignInsCreateDocument`.
 */
export const signInsCreateAttributesSchema = z.object({
  /** The address that gets the code; required for `email_code`, not allowed for `sso`. */
  email: z.email().optional(),
  /**
   * `operator` signs in an operator: only on the operator address and only for addresses in `platform.operators`; MFA is always required.
   *
   * @default "user"
   */
  principalType: z.enum(["user", "operator"]).optional(),
  /**
   * `email_code` mails a code; `sso` signs a user in with an identity provider of the organization.
   *
   * @default "email_code"
   */
  method: z.enum(["email_code", "sso"]).optional(),
  /** The active identity provider of `sso`. */
  identityProviderId: z.uuid().optional(),
  /** Where the browser goes after `sso`: a path of this origin other than the sign-in screen. */
  returnTo: z.string().max(2048).optional(),
});
