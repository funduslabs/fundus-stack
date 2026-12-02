/**
 * An access token for Key Vault from Microsoft Entra ID.
 */
export interface EntraToken {
  /** The bearer token. */
  readonly token: string;
  /** When to get a new one (epoch milliseconds). */
  readonly renewAt: number;
}
