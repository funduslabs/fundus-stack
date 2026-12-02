/**
 * The Azure cloud the vaults live in. It sets the Entra login host, the
 * Key Vault DNS suffix and the token audience.
 */
export type AzureCloud = "public" | "usgov" | "china";
