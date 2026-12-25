/** The attributes of `GET /organization/logo`. */
export interface IOrganizationLogoAttributes {
  /** The logo in base64, always a PNG the platform drew; `null` without one. */
  readonly image: string | null;
  /** The background it can be seen on; absent without a logo. */
  readonly background?: "light" | "dark";
}
