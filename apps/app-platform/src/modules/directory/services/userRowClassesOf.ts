import { cn } from "@fundusstack/module-sdk/components";
import type { IUser } from "@fundusstack/platform-sdk";
import { DEACTIVATED_ROW_CLASSES } from "../constants/DEACTIVATED_ROW_CLASSES.ts";
import { SYNCED_ROW_CLASSES } from "../constants/SYNCED_ROW_CLASSES.ts";

/**
 * The look of a user's row in the list: violet for a synced user, striped for a deactivated one, both for both.
 *
 * @param user The user of the row.
 * @returns The classes.
 */
export function userRowClassesOf(user: IUser): string {
  return cn(
    user.managedBy != null && SYNCED_ROW_CLASSES,
    user.status === "deactivated" && DEACTIVATED_ROW_CLASSES,
  );
}
