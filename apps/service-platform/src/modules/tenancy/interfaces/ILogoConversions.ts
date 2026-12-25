/** Runs the conversions of logos one after the other. */
export interface ILogoConversions {
  /**
   * Runs a conversion after those of other tenants that came before it;
   * `undefined` while another one of the same tenant waits or runs, or when
   * the queue is full.
   */
  readonly run: <TValue>(tenantId: string, convert: () => Promise<TValue>) => Promise<TValue> | undefined;
}
