import type { PlatformTargetInput } from "./PlatformTargetInput.ts";
import type { WrittenZedToken } from "./WrittenZedToken.ts";

/**
 * What `platformRelationshipTarget` needs.
 */
export interface PlatformRelationshipTargetInput extends PlatformTargetInput {
  /**
   * Stores the ZedToken of an applied change with the product's resource.
   * Throwing retries the whole message, so the change is sent again.
   */
  readonly onZedToken?: (written: WrittenZedToken) => Promise<void>;
}
