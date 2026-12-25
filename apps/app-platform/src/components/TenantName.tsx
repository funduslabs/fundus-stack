import type { JSX } from "react";
import type { ITenantNameProps } from "../interfaces/ITenantNameProps.ts";
import { OrganizationLogo } from "./OrganizationLogo.tsx";

/**
 * The tenant's logo and name, as the organization menu's button shows
 * them and as plain text without a menu.
 *
 * @param props See {@link ITenantNameProps}.
 * @returns The logo, or the initials, and the name.
 */
export function TenantName({ name }: ITenantNameProps): JSX.Element {
  return (
    <>
      <OrganizationLogo size="md" isDecorative />
      <span className="truncate font-semibold max-sm:sr-only" data-testid="tenant-name">
        {name}
      </span>
    </>
  );
}
