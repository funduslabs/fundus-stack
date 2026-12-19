/**
 * A credential an operation accepts, by its security scheme name in the
 * API document.
 */
export type ISecurityScheme =
  | "sessionCookie"
  | "bearerToken"
  | "productJwt"
  | "oauthAccessToken"
  | "operatorSession";
