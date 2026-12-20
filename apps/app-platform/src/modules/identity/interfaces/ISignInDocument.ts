import type { ISignInStatus } from "./ISignInStatus.ts";

/** A sign-in as the platform answers it; `meta` carries the secrets that are shown once, or where single sign-on goes. */
export interface ISignInDocument {
  /** The sign-in. */
  readonly data: {
    readonly id: string;
    readonly attributes: {
      readonly status: ISignInStatus;
      readonly email?: string;
      readonly attemptsRemaining?: number;
      readonly resendAvailableAt?: string | null;
      readonly expiresAt?: string;
    };
  };
  /** The secrets of the answer. */
  readonly meta?: {
    /** The `otpauth://` URI after `enroll-mfa`, the recovery codes after an enrolment's `verify-mfa`. */
    readonly secret?: string | readonly string[];
    /** The authorization request at the identity provider, after a single sign-on started. */
    readonly redirectUri?: string;
  };
}
