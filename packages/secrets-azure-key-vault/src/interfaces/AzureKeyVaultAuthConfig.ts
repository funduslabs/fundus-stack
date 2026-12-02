/**
 * How the provider gets a Microsoft Entra token for Key Vault. Credentials
 * are written as references in `fundus.config.yaml` (`${env:…}`,
 * `${file:…}`), never as values.
 */
export type AzureKeyVaultAuthConfig =
  | {
      /** Workload identity: a federated token file (AKS) exchanged for an Entra token. */
      readonly method: "workloadIdentity";
      /** The Entra tenant (directory) id of the app registration or managed identity. */
      readonly entraTenantId: string;
      /** The client id of the app registration or user-assigned managed identity. */
      readonly clientId: string;
      /** File holding the federated token, read at every login because it is rotated. */
      readonly tokenFile: string;
    }
  | {
      /** Managed identity through the instance metadata service or an App Service identity endpoint. */
      readonly method: "managedIdentity";
      /** The client id of a user-assigned identity; absent: the system-assigned one. */
      readonly clientId?: string | undefined;
      /** The token endpoint; the instance metadata service by default. */
      readonly endpoint: string;
      /** The `IDENTITY_HEADER` of App Service and Container Apps; set, the endpoint is called their way. */
      readonly identityHeader?: string | undefined;
    }
  | {
      /** Client credentials with a client secret. */
      readonly method: "clientSecret";
      /** The Entra tenant (directory) id of the app registration. */
      readonly entraTenantId: string;
      /** The client id of the app registration. */
      readonly clientId: string;
      /** The client secret. */
      readonly clientSecret: string;
    }
  | {
      /** Client credentials with a certificate: a signed client assertion. */
      readonly method: "clientCertificate";
      /** The Entra tenant (directory) id of the app registration. */
      readonly entraTenantId: string;
      /** The client id of the app registration. */
      readonly clientId: string;
      /** PEM with the certificate and its RSA private key (unencrypted). */
      readonly certificate: string;
    };
