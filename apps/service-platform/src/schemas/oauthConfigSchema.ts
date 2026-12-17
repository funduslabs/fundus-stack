import { z } from "zod";
import { durationSchema } from "@fundusstack/config";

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
        allowHttp: z.boolean().default(false),
        /**
         * Private, loopback and link-local addresses a `jwks_uri` may still
         * resolve to (exact IP addresses). Every other such address is refused.
         */
        allowedPrivateAddresses: z.array(z.string().min(1)).default([]),
        /** How long fetched keys are used before they are fetched again. */
        maxAge: durationSchema.prefault("5m"),
      })
      .prefault({}),
  })
  .prefault({});
