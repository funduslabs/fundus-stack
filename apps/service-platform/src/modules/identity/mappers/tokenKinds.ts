/**
 * How each kind of token is written: the prefix of its id and of the
 * secret, which makes leaked tokens easy to recognise (secret scanners).
 */
export const tokenKinds = {
  user: { idPrefix: "pat", secretPrefix: "fpat_" },
  service_account: { idPrefix: "apt", secretPrefix: "fsat_" },
} as const;
