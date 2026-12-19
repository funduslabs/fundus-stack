/** The part of Vault's answer to a leased read or a renewal the provider uses. */
export interface LeaseResponse {
  /** The id of the lease, used to renew and revoke it. */
  readonly lease_id: string;
  /** How long the lease lasts, in seconds; `0` when it does not end. */
  readonly lease_duration: number;
  /** Whether the lease can be renewed. */
  readonly renewable: boolean;
  /** The secret's fields; absent or `null` when the answer carries none. */
  readonly data?: Readonly<Record<string, unknown>> | null | undefined;
}
