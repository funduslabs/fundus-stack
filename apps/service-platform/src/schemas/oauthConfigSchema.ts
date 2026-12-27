import { z } from "zod";
import { durationSchema } from "@fundusstack/server-sdk/config";

/** The screens the OAuth authorization endpoint sends browsers to, as paths on the tenant origin. */
export const oauthConfigSchema = z
  .object({
    /** Sign-in screen; gets the authorization request to repeat as `returnTo`. */
    signInPath: z.string().startsWith("/").default("/sign-in"),
    /** Consent screen; gets the pending authorization as `authorization`. */
    consentPath: z.string().startsWith("/").default("/consent"),
    /** Fetching the keys of clients that registered a `jwks_uri`. */
    jwksUri: z
      .object({
        /** Whether a `jwks_uri` may use plain `http`; off, only `https`. */
        isHttpAllowed: z.boolean().default(false),
        /** Renamed to `isHttpAllowed`. */
        allowHttp: z
          .never({
            error: "platform.oauth.jwksUri.allowHttp is renamed: set platform.oauth.jwksUri.isHttpAllowed.",
          })
          .optional(),
        /**
         * Whether a `jwks_uri` may reach private networks the way out of the
         * gateway allows. Off, the way out refuses all private networks for
         * it, because anyone may register a client; loopback, link-local and
         * metadata addresses are refused either way.
         */
        canReachPrivateNetworks: z.boolean().default(false),
        /** Renamed to `canReachPrivateNetworks`. */
        allowPrivateNetworks: z
          .never({
            error:
              "platform.oauth.jwksUri.allowPrivateNetworks is renamed: set platform.oauth.jwksUri.canReachPrivateNetworks.",
          })
          .optional(),
        /** Removed: see `canReachPrivateNetworks`. */
        allowedPrivateAddresses: z
          .never({
            error:
              "platform.oauth.jwksUri.allowedPrivateAddresses is gone: set platform.oauth.jwksUri.canReachPrivateNetworks.",
          })
          .optional(),
        /** How long fetched keys are used before they are fetched again. */
        maxAge: durationSchema.prefault("5m"),
      })
      .prefault({}),
    /** The OpenID Connect identity providers tenants add for single sign-on. */
    identityProviders: z
      .object({
        /** Whether an issuer may use plain `http`; off, only `https` issuers are accepted. */
        isHttpAllowed: z.boolean().default(false),
        /** How long the discovery document and the keys of a provider are used before they are fetched again. */
        maxAge: durationSchema.prefault("5m"),
      })
      .prefault({}),
  })
  .prefault({});
