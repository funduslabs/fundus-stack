import type { IHostTextKey } from "./IHostTextKey.ts";
import type { IPermissionNeeds } from "./IPermissionNeeds.ts";

/** An action of the platform in the command menu (`HOST_ACTIONS`). */
export interface IHostAction extends IPermissionNeeds {
  /** The action's id, unique among the host's actions. */
  readonly id: string;
  /** The key of its label. */
  readonly label: IHostTextKey;
  /** The key of further words the search matches. */
  readonly keywords: IHostTextKey;
  /** A name of the `@fundusstack/module-sdk/components` icon set. */
  readonly icon: string;
  /** The page that answers it. */
  readonly path: string;
  /** The `action` the page answers with `useRequestedAction`. */
  readonly action: string;
}
