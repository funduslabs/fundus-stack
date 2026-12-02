import type { FakeCaller } from "./FakeCaller.ts";

/**
 * A batch of relationship updates to check and apply.
 */
export interface RelationshipsWriteInput {
  /** Who writes. */
  readonly caller: FakeCaller;
  /** The request body. */
  readonly text: string;
}
