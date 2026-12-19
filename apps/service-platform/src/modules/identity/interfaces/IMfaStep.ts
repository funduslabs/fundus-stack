/**
 * What a sign-in needs after the emailed code: nothing more, a code of an
 * authenticator app, or enrolling one first.
 */
export type IMfaStep = "none" | "mfa_required" | "mfa_enrollment_required";
