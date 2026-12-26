import type { ILogoProps } from "@fundusstack/module-sdk/components";

/** Props of `OrganizationLogo`. */
export interface IOrganizationLogoProps {
  /** The height of the logo. */
  readonly size: NonNullable<ILogoProps["size"]>;
  /** Whether the name stands next to it as text. */
  readonly isDecorative?: boolean;
}
