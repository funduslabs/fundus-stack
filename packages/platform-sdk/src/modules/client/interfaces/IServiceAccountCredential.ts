import type { components } from "../../../generated/v1.ts";

/**
 * A client secret or public key of a service account (`service-account-credentials`): its id and
 * attributes, never the secret.
 */
export type IServiceAccountCredential = { readonly id: string } & Readonly<
  components["schemas"]["ServiceAccountCredentialsAttributes"]
>;
