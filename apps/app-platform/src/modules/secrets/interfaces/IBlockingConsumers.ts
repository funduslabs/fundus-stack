import type { ISecretConsumer } from "./ISecretConsumer.ts";

/** What blocks a deletion. */
export interface IBlockingConsumers {
  /** The services that still use the secret, or a secret in the folder. */
  readonly consumers: readonly ISecretConsumer[];
  /** Whether there are more than the platform listed. */
  readonly hasMore: boolean;
}
