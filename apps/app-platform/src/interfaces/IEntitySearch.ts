import type { IPlatformClient } from "@fundusstack/platform-sdk";
import type { IEntityHit } from "./IEntityHit.ts";
import type { IHostI18n } from "./IHostI18n.ts";

/** A kind of object the command menu searches on the platform. */
export interface IEntitySearch {
  /** The id of the kind, also its group in the menu. */
  readonly id: string;
  /** The heading of its group. */
  readonly heading: (i18n: IHostI18n) => string;
  /** A name of the `@fundusstack/module-sdk/components` icon set. */
  readonly icon: string;
  /** The tenant-wide permission that reads these objects; without it the menu does not ask. */
  readonly permission: string;
  /** At most `HITS` objects matching `text` (two characters or more). */
  readonly find: (
    client: IPlatformClient,
    text: string,
    signal: AbortSignal,
  ) => Promise<readonly IEntityHit[]>;
}
