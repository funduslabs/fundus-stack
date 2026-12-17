import type { IHostAccess } from "./IHostAccess.ts";

/** The user's session as permissions change it, with the check the modules' platform objects ask. */
export interface IAccess extends IHostAccess {
  /** Whether the user holds a permission now. */
  readonly has: (permission: string) => boolean;
}
