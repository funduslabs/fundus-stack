/** An operation of a document whose path may be the one of a request. */
export interface ICandidateOperation {
  /** Its method, in lower case. */
  readonly method: string;
  /** Whether the public address serves it. */
  readonly isServed: boolean;
  /** Whether the path of the request is spelled exactly like the template. */
  readonly isExact: boolean;
}
