/**
 * The limits of `fundus.platform.sign_in.refusals`: too many sign-ins of an
 * address, the pause between two codes to it, the codes a day of the
 * installation, and the mails a day of a demo.
 */
export const SIGN_IN_LIMITS = ["address", "code_pause", "installation", "demo"] as const;
