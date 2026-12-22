import type { ICreatePlatformClientArgs } from "./ICreatePlatformClientArgs.ts";
import type { IServiceCredentials } from "./IServiceCredentials.ts";

/** How to create the client that resolves the secrets of a service (`createSecretClient`). */
export interface ICreateSecretClientArgs extends Omit<ICreatePlatformClientArgs, "transport"> {
  /** The service's credentials (`createServiceCredentials`): it resolves as itself, never for a user. */
  readonly credentials: Pick<IServiceCredentials, "forTenant">;
  /** How long a value is used without asking again, in milliseconds; 60 000 by default. */
  readonly ttlMs?: number;
  /**
   * The greatest age, in milliseconds, of a value that is still used while
   * the platform or the source of the secret is out of service; 900 000 (15
   * minutes) by default, 0 for never.
   */
  readonly staleIfErrorMs?: number;
  /** After how many milliseconds an unanswered request counts as an outage; 15 000 by default, longer than the platform waits for a source. */
  readonly timeoutMs?: number;
}
