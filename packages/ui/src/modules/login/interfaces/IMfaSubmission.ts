/** An authenticator code (six digits) or a recovery code, as entered. */
export type IMfaSubmission = { readonly code: string } | { readonly recoveryCode: string };
