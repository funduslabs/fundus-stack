import type { IApplicationAttributes } from "../interfaces/IApplicationAttributes.ts";

/**
 * What a block or unblock question names: status, name and where the
 * application redirects.
 *
 * @param application The attributes of the application.
 * @returns A text that differs when any of them differs.
 */
export function applicationIdentityOf(application: IApplicationAttributes): string {
  return JSON.stringify([application.status, application.clientName, application.redirectUris]);
}
