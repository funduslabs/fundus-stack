import type { IExchangeCache } from "./IExchangeCache.ts";

/** What the functions of `closeOnRevocation` share about one event stream. */
export interface IRevocationWatch {
  /** The reader of the body of the service. */
  readonly reader: ReadableStreamDefaultReader<Uint8Array>;
  /** The hash of the exchanged credential. */
  readonly credentialHash: string;
  /** Where its revocation is seen. */
  readonly cache: IExchangeCache;
  /** Whether the stream ended: read to its end, failed, cancelled or closed on revocation. */
  readonly hasEnded: () => boolean;
  /** Ends the stream's checks. */
  readonly end: () => void;
}
