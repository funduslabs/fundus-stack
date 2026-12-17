import { Badge } from "@fundusstack/ui";
import { useHost } from "../../providers/HostProvider.tsx";

/** Whether a role is built in (`owner`, `admin`, `member`) or custom. */
export function RoleKindBadge({ role }: { readonly role: { readonly builtIn?: string | null } }) {
  const { i18n } = useHost();
  return role.builtIn == null ? (
    <Badge>{i18n.t("orgAccess.roles.custom")}</Badge>
  ) : (
    <Badge tone="data">{i18n.t("orgAccess.roles.builtIn")}</Badge>
  );
}
