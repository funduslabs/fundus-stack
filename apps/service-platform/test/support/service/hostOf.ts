import { networkAliasOf } from "@fundusstack/testing-sdk/environment";
import { networkDomain } from "./networkDomain.ts";

/**
 * The name on the run's network of the service container that
 * `startService` or `startGateway` starts under a name, known before it
 * starts: a platform names its gateway's way out before the gateway runs.
 */
export function hostOf(name: string): string {
  return `${networkAliasOf(name)}.${networkDomain()}`;
}
