/**
 * The parts of a `sign-ins` document the harness reads.
 */
export interface SignInState {
  /** The document. */
  readonly data: {
    /** Id of the sign-in. */
    readonly id: string;
    /** Attributes. */
    readonly attributes: {
      /** Status after the request. */
      readonly status: string;
    };
  };
  /** `credential`: the `otpauth` URI after `enroll-mfa`, the recovery codes after the first `verify-mfa`. */
  readonly meta?: { readonly credential?: string | string[] };
}
