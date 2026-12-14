/**
 * How each kind of token is written: the prefix of the secret, which makes leaked tokens easy to recognise (secret scanners).
 */
export const tokenKinds = {
  user: { secretPrefix: "fpat_" },
  service_account: { secretPrefix: "fsat_" },
} as const;
