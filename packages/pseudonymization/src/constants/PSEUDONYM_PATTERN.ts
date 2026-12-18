/** `psn_` and 26 characters of lowercase Crockford base32 (ADR 0013 §1.1). */
export const PSEUDONYM_PATTERN: RegExp = /^psn_[0-9a-hjkmnp-tv-z]{26}$/u;
