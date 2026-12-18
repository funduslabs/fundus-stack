import type { IPlatformTarget } from "./IPlatformTarget.ts";
import type { IWrittenZedToken } from "./IWrittenZedToken.ts";

/**
 * What `platformRelationshipTarget` needs.
 */
export interface IPlatformRelationshipTargetArgs extends IPlatformTarget {
  /**
   * Stores the ZedToken of an applied change with the product's resource.
   * Throwing retries the whole message, so the change is sent again.
   */
  readonly onZedToken?: (written: IWrittenZedToken) => Promise<void>;
}
