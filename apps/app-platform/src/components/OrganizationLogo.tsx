import { Logo, Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useOrganizationLogo } from "../hooks/useOrganizationLogo.ts";
import type { IOrganizationLogoProps } from "../interfaces/IOrganizationLogoProps.ts";
import { logoUrlOf } from "../services/logoUrlOf.ts";

/**
 * The logo of the organization, or its initials without one and when it
 * cannot be read.
 *
 * @param props See {@link IOrganizationLogoProps}.
 * @returns The logo, or a placeholder until it is read.
 */
export function OrganizationLogo({ size, isDecorative = false }: IOrganizationLogoProps): JSX.Element {
  const { name } = useHost().session.tenant;
  const logo = useOrganizationLogo();
  if (logo.isPending) return <Skeleton className="size-6 shrink-0" />;
  const src = logoUrlOf(logo.data?.data.attributes.image);
  return <Logo name={name} src={src} size={size} isDecorative={isDecorative} />;
}
