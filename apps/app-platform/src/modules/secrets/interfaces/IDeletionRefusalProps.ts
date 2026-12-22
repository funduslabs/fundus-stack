import type { IBlockingConsumers } from "./IBlockingConsumers.ts";

/** Props of `DeletionRefusal`. */
export interface IDeletionRefusalProps {
  /** Why the platform refused the deletion. */
  readonly error: Error;
  /** The services that block it; none when it was refused for another reason. */
  readonly blocking: IBlockingConsumers | undefined;
}
