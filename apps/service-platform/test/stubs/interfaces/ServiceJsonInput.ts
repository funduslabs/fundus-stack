/**
 * What `fetchServiceJson` fetches.
 */
export interface ServiceJsonInput {
  /** Port of the service. */
  readonly servicePort: number;
  /** Public URL of the document; its host is sent as `Host`. */
  readonly url: URL;
}
