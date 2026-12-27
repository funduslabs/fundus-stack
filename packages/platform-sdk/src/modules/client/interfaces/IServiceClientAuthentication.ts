/**
 * How a service authenticates at the token endpoint as its own service
 * account (policy § 9.7 (4)): the client secret referenced in
 * `fundus.config.yaml` (`client_secret_basic`), or a private key whose public
 * key is configured there (`private_key_jwt`, RFC 7523).
 */
export type IServiceClientAuthentication =
  | {
      /** The client secret, resolved by `@fundusstack/server-sdk/config` (`${env:…}`, `${file:…}`). */
      readonly clientSecret: string;
    }
  | {
      /**
       * The private key that signs the client assertions: RSA
       * (`RSASSA-PKCS1-v1_5` → `RS256`, `RSA-PSS` → `PS256`, both SHA-256) or
       * ECDSA P-256 (`ES256`), with the usage `sign`.
       */
      readonly privateKey: CryptoKey;
      /** The `kid` of the key in the configured JWKS, sent in the assertion's header. */
      readonly keyId?: string;
    };
