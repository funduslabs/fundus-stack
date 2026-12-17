import { Avatar } from "@fundusstack/ui";
import type { JSX } from "react";
import type { ITenantNameProps } from "../interfaces/ITenantNameProps.ts";

/**
 * The tenant's avatar and name, as the organization menu's button shows
 * them and as plain text without a menu.
 *
 * @param props See {@link ITenantNameProps}.
 * @returns The avatar and the name.
 */
export function TenantName({ name }: ITenantNameProps): JSX.Element {
  return (
    <>
      <Avatar name={name} shape="square" size="md" />
      <span className="hidden truncate font-semibold sm:block" data-testid="tenant-name">
        {name}
      </span>
    </>
  );
}
