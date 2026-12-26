import { Logo, Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useOrganizationLogo } from "../hooks/useOrganizationLogo.ts";
import type { IOrganizationLogoProps } from "../interfaces/IOrganizationLogoProps.ts";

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
  const { image = null, background } = logo.data?.data.attributes ?? {};
  // Always a PNG: whatever the answer holds, the browser reads it as nothing else.
  const src = image === null ? undefined : `data:image/png;base64,${image}`;
  return <Logo name={name} src={src} background={background} size={size} isDecorative={isDecorative} />;
}
