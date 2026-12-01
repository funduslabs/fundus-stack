/**
 * A credential an operation accepts, by its security scheme name in the
 * API document.
 */
export type SecurityScheme =
  | "sessionCookie"
  | "bearerToken"
  | "productJwt"
  | "oauthAccessToken"
  | "operatorSession";
