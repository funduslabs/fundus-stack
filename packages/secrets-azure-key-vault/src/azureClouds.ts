import type { AzureCloud } from "./interfaces/AzureCloud.ts";

/** The Entra login host, Key Vault DNS suffix and token audience of each Azure cloud. */
export const azureClouds: Readonly<
  Record<
    AzureCloud,
    { readonly authorityHost: string; readonly vaultSuffix: string; readonly audience: string }
  >
> = {
  public: {
    authorityHost: "https://login.microsoftonline.com",
    vaultSuffix: "vault.azure.net",
    audience: "https://vault.azure.net",
  },
  usgov: {
    authorityHost: "https://login.microsoftonline.us",
    vaultSuffix: "vault.usgovcloudapi.net",
    audience: "https://vault.usgovcloudapi.net",
  },
  china: {
    authorityHost: "https://login.chinacloudapi.cn",
    vaultSuffix: "vault.azure.cn",
    audience: "https://vault.azure.cn",
  },
} as const;
