import { z } from "zod";

/**
 * The OpenAPI component `SignInMethodsAttributes`.
 */
export const signInMethodsAttributesSchema = z.object({
  /**
   * Whether a sign-in with an emailed code may be started (`POST /auth/sign-ins` with `method: email_code`). Where single sign-on is enforced, only break-glass users get a code.
   *
   * Read-only: set by the server, ignored in requests.
   */
  isEmailCodeAvailable: z.boolean(),
  /**
   * Whether the organization enforces single sign-on; the screen offers its identity providers first.
   *
   * Read-only: set by the server, ignored in requests.
   */
  isSsoEnforced: z.boolean(),
  /**
   * The active identity providers of the organization, in the order they were added; none on the operator address.
   *
   * Read-only: set by the server, ignored in requests.
   */
  identityProviders: z.array(z.object({ id: z.uuid(), name: z.string() })),
});
