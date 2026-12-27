import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/**
 * The customer's view of its tenant: same id, without the operator
 * fields. The OpenAPI component `OrganizationsAttributes`; server-set
 * members are read-only there and ignored in requests.
 */
export const organizationsAttributesSchema = z.object({
  /** Display name of the organization. */
  name: z.string().min(1).max(120).optional(),
  /** Subdomain label of the organization's host. */
  slug: z.string().optional(),
  /** Host of the organization's origin. */
  host: z.string().optional(),
  /** The domain the organization shares with others, when its address is directly below one of the installation; absent for an address of its own. */
  baseDomain: z.string().optional(),
  /** Changed by operators only. */
  status: z.enum(["active", "suspended"]).optional(),
  /** Locale of mails and screens unless a user chooses another one. */
  defaultLocale: z.enum(["en", "de"]).optional(),
  /** Settings of the organization. */
  settings: z
    .object({
      /** What happens to service accounts. */
      serviceAccounts: z
        .object({
          /** What happens to a service account when its owner is deactivated; default `suspend`. */
          onOwnerDeactivated: z.enum(["suspend", "keep"]).optional(),
        })
        .optional(),
      /** Sign-in security. */
      security: z
        .object({
          /** Every user who signs in with an email code needs an authenticator app; default `false`. */
          isMfaRequired: z.boolean().optional(),
          /** Users sign in with an identity provider; only break-glass users get an email code; default `false`. */
          isSsoEnforced: z.boolean().optional(),
          /** A first single sign-on of an unknown address creates the user; default `false`. */
          isJustInTimeProvisioningEnabled: z.boolean().optional(),
        })
        .optional(),
    })
    .optional(),
  /** Where the members ask for help: a web page or a `mailto:` address of the installation; absent without one. Set in its configuration. */
  supportUrl: z.string().optional(),
  /** Whether the organization is a demo, one with an end date; set by operators when they create it. */
  isDemo: z.boolean().optional(),
  /** When the demo ends; absent unless `isDemo`. Changed by operators only. */
  expiresAt: timestampSchema.optional(),
  /** When the organization was created. */
  createdAt: timestampSchema.optional(),
  /** When the organization was last changed. */
  updatedAt: timestampSchema.optional(),
});
