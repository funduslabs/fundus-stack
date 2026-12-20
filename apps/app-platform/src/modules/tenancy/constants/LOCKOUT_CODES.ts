/** The refusals of `PATCH /organization` that would lock members out of single sign-on. */
export const LOCKOUT_CODES = ["identity_provider_required", "break_glass_user_required"] as const;
