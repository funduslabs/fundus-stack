import { z } from "zod";
import { authorizedApplicationAccessSchema } from "./authorizedApplicationAccessSchema.ts";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `AuthorizedApplicationsAttributes`.
 */
export const authorizedApplicationsAttributesSchema = z.object({
  /**
   * `clientName` of the application, as shown on the consent screen.
   *
   * Read-only: set by the server, ignored in requests.
   */
  name: z.string().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  clientUri: z.url().nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  logoUri: z.url().nullable().optional(),
  /**
   * `blocked` when an admin blocked the application for the organization; its access is revoked then.
   *
   * Read-only: set by the server, ignored in requests.
   */
  applicationStatus: z.enum(["active", "blocked"]).optional(),
  /**
   * Sign-in with Fundus (OIDC): the user agreed that the application may sign them in and receive these claims. Independent of products; `null` if never consented.
   *
   * Read-only: set by the server, ignored in requests.
   */
  signIn: z
    .object({
      /**
       * Identity scopes the user agreed to share (`openid` always).
       */
      claims: z.array(z.enum(["openid", "profile", "email"])),
      authorizedAt: timestampSchema,
      lastUsedAt: timestampSchema.nullable().optional(),
    })
    .nullable()
    .optional(),
  /**
   * What the application may do: act as the user in these products. There are no scopes (ADR G-0012 §3.2); the user's own permissions apply.
   *
   * Read-only: set by the server, ignored in requests.
   */
  access: z.array(authorizedApplicationAccessSchema).optional(),
  /**
   * First consent of the user to this client.
   *
   * Read-only: set by the server, ignored in requests.
   */
  authorizedAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  lastUsedAt: timestampSchema.nullable().optional(),
});
