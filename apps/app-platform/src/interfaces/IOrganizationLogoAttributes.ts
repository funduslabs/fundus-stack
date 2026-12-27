/** The attributes of `GET /organization/logo`. */
export interface IOrganizationLogoAttributes {
  /** The logo in base64, always a PNG the platform drew; `null` without one. */
  readonly image: string | null;
  /** The background the platform measured it to be seen on; the console does not use it. */
  readonly background?: "light" | "dark";
}
