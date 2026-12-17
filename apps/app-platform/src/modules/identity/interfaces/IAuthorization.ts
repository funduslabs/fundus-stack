import type { IIdentityClaim } from "./IIdentityClaim.ts";

/** A pending authorization as the consent screen reads it (`GET /auth/authorizations/{id}`). */
export interface IAuthorization {
  /** The id of the authorization. */
  readonly id: string;
  /** Whether the user answered it. */
  readonly status: "pending" | "approved" | "denied";
  /** The name the application registered. */
  readonly clientName: string;
  /** The website the application registered. */
  readonly clientUri: string | null;
  /** The callback the browser returns to. */
  readonly redirectUri: string;
  /** The product slug of `resource`; `null` for sign-in only. */
  readonly product: string | null;
  /** The name of the product. */
  readonly productName: string | null;
  /** The identity claims the application asks for. */
  readonly claims: readonly IIdentityClaim[];
}
