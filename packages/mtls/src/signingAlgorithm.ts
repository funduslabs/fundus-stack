/** The algorithm of every key and signature of this package: ECDSA on P-256 with SHA-256. */
export const SIGNING_ALGORITHM = { name: "ECDSA", namedCurve: "P-256", hash: "SHA-256" } as const;
