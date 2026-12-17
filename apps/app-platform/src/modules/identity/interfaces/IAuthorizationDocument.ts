import type { IAuthorization } from "./IAuthorization.ts";

/** An authorization as the platform answers it; a decision's answer names where the browser goes. */
export interface IAuthorizationDocument {
  /** The authorization. */
  readonly data: { readonly id: string; readonly attributes: Omit<IAuthorization, "id"> };
  /** Where the browser goes after a decision. */
  readonly meta?: { readonly redirectUri?: string };
}
