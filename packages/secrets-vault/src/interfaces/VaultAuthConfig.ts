/**
 * How the provider logs in to Vault. Credentials are written as references
 * in `fundus.config.yaml` (`${env:…}`, `${file:…}`), never as values.
 */
export type VaultAuthConfig =
  | {
      /** A Vault token used as it is; renew or replace it outside the deployable. */
      readonly method: "token";
      /** The token. */
      readonly token: string;
    }
  | {
      /** AppRole login with a role id and a secret id. */
      readonly method: "approle";
      /** Mount of the AppRole auth method; `approle` by default. */
      readonly mount: string;
      /** The role id. */
      readonly roleId: string;
      /** The secret id. */
      readonly secretId: string;
    }
  | {
      /** Kubernetes login with the pod's service account token. */
      readonly method: "kubernetes";
      /** Mount of the Kubernetes auth method; `kubernetes` by default. */
      readonly mount: string;
      /** The Vault role bound to the service account. */
      readonly role: string;
      /** File holding the service account token, read at every login because Kubernetes rotates it. */
      readonly jwtFile: string;
    };
