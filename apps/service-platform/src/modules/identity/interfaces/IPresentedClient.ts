/**
 * The client authentication a request presents, not yet verified, by the
 * method it uses.
 */
export type IPresentedClient =
  | { readonly method: "none"; readonly clientId: string }
  | { readonly method: "client_secret_basic"; readonly clientId: string; readonly secret: string }
  | { readonly method: "private_key_jwt"; readonly clientId: string; readonly assertion: string };
