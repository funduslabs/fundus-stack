/**
 * A stored response for one `Idempotency-Key`.
 */
export interface IIdempotencyRecord {
  /** Hash of method, path and body of the first request; a different request with the same key is rejected. */
  readonly fingerprint: string;
  /** `processing` while the first request runs, `completed` once its response is stored. */
  readonly state: "processing" | "completed";
  /** Status of the stored response. */
  readonly status?: number;
  /** Headers of the stored response. */
  readonly headers?: readonly (readonly [string, string])[];
  /** Body of the stored response. */
  readonly body?: string;
  /** The response was not kept (it carried secrets); a retry is `409`. */
  readonly isWithheld?: boolean;
  /** When the record is forgotten, in milliseconds since the epoch. */
  readonly expiresAt: number;
}
