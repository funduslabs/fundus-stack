import { Badge, cn, HoverPopover, NavigationIcon } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { HOST_NAVIGATION } from "../constants/HOST_NAVIGATION.ts";
import { useHost } from "../hooks/useHost.ts";
import type { IPermissionTagProps } from "../interfaces/IPermissionTagProps.ts";

/**
 * A number of permissions, or that these are all, as a tag with the icon
 * permissions have in the sidebar. The tag opens a panel that lists them.
 *
 * @param props The number, whether the tag says what it counts and the content of the panel.
 * @returns The tag.
 */
export function PermissionTag({
  count,
  isEvery,
  isLabelled = false,
  children,
}: IPermissionTagProps): JSX.Element {
  const { t } = useHost().i18n;
  const label = isEvery ? t("orgAccess.permissions.every") : t("orgAccess.permissions.count", { count });
  const short = isEvery ? t("orgAccess.permissions.all") : count;
  const icon = HOST_NAVIGATION.find((entry) => entry.id === "permissions")?.icon ?? "";
  const tag = (
    <button type="button" aria-label={label} className="flex w-fit cursor-pointer rounded-sm focus-ring">
      <Badge tone={isLabelled ? "data" : "accent"} className={cn("tabular-nums", isLabelled && "text-fg")}>
        <NavigationIcon name={icon} />
        {isLabelled ? label : short}
      </Badge>
    </button>
  );
  return (
    <HoverPopover trigger={tag} title={label}>
      {children}
    </HoverPopover>
  );
}
