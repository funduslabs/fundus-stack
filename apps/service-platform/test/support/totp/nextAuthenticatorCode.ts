import { setTimeout as sleep } from "node:timers/promises";
import type { AuthenticatorApp } from "../interfaces/AuthenticatorApp.ts";
import { computeTotp } from "./computeTotp.ts";
import { totpStepMs } from "./totpStepMs.ts";

/**
 * The next code of an authenticator app that the service accepts: the
 * current time step, or the one after the last used step (the service
 * allows one step of drift and no step twice). Waits for the next step
 * when both are used.
 */
export async function nextAuthenticatorCode(app: AuthenticatorApp): Promise<string> {
  const current = Math.floor(Date.now() / totpStepMs);
  const counter = Math.max(current, app.lastCounter + 1);
  if (counter > current + 1) await sleep((counter - 1) * totpStepMs - Date.now() + 100);
  app.lastCounter = counter;
  return computeTotp(app.secret, counter);
}
