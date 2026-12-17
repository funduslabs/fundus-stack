/** The members of a JWK that only a private or symmetric key has (RFC 7518 § 6). */
export const PRIVATE_JWK_MEMBERS = ["d", "p", "q", "dp", "dq", "qi", "oth", "k"] as const;
