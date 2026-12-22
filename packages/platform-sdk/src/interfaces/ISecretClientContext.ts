import type { ICachedSecret } from "./ICachedSecret.ts";
import type { ICreateSecretClientArgs } from "./ICreateSecretClientArgs.ts";
import type { IQueuedSecretQuestion } from "./IQueuedSecretQuestion.ts";

/** What the functions of one `createSecretClient` share. */
export interface ISecretClientContext {
  /** How to reach the platform, and as whom. */
  readonly input: ICreateSecretClientArgs;
  /** How long a value is used without asking again. */
  readonly ttlMs: number;
  /** The greatest age of a value used during an outage. */
  readonly staleIfErrorMs: number;
  /** After how long an unanswered request counts as an outage. */
  readonly timeoutMs: number;
  /** The secrets by tenant and question. */
  readonly cache: Map<string, Map<string, ICachedSecret>>;
  /** The questions by tenant that go out with the next request. */
  readonly queues: Map<string, readonly IQueuedSecretQuestion[]>;
}
