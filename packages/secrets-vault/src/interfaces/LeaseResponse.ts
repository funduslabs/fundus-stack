/** The part of Vault's answer to a leased read or a renewal the provider uses. */
export interface LeaseResponse {
  readonly lease_id: string;
  readonly lease_duration: number;
  readonly renewable: boolean;
  readonly data?: Readonly<Record<string, unknown>> | null | undefined;
}
