import { computeTotp } from "./computeTotp.ts";
import { totpStepMs } from "./totpStepMs.ts";

/**
 * A 6-digit code that no time step near now accepts for the secret.
 */
export function wrongAuthenticatorCode(secret: string): string {
  const current = Math.floor(Date.now() / totpStepMs);
  const valid = new Set([-2, -1, 0, 1, 2].map((offset) => computeTotp(secret, current + offset)));
  let candidate = 0;
  while (valid.has(String(candidate).padStart(6, "0"))) candidate += 1;
  return String(candidate).padStart(6, "0");
}
