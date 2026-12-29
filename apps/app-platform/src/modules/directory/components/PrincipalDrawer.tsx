import { Button, Drawer, Skeleton } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { PRINCIPAL_PAGES } from "../../../constants/PRINCIPAL_PAGES.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useStoredNumber } from "../../../hooks/useStoredNumber.ts";
import { PRINCIPAL_DRAWER_PARTS } from "../constants/PRINCIPAL_DRAWER_PARTS.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useOpenPrincipalLabel } from "../hooks/useOpenPrincipalLabel.ts";
import { useRefreshTeamMembers } from "../hooks/useRefreshTeamMembers.ts";
import type { IPrincipalDrawerProps } from "../interfaces/IPrincipalDrawerProps.ts";

/**
 * The details of a user, team or service account beside the list it was chosen from, with its actions and the way to
 * its page.
 *
 * @param props The principal, whether the drawer is open, how to close it and the access of a team.
 * @returns The drawer.
 */
export function PrincipalDrawer(props: IPrincipalDrawerProps): JSX.Element {
  const { principal, isOpen, onBack, onClose, getAccessSection } = props;
  const { type, id } = principal;
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { name, email } = useOpenPrincipalLabel({ principal, isOpen });
  const [width, setWidth] = useStoredNumber("drawer.width");
  const refreshMembers = useRefreshTeamMembers();
  const { Content, Actions } = PRINCIPAL_DRAWER_PARTS[type];
  // The id stands in for a name that is not read yet.
  const isNamed = name !== "" && name !== id;
  function handleDeleted(): void {
    onClose();
    void refreshMembers();
  }
  return (
    <Drawer
      open={isOpen}
      onOpenChange={onClose}
      onBack={onBack}
      backLabel={t("drawerBack")}
      width={width}
      onWidthChange={setWidth}
      closeLabel={i18n.t("orgAccess.close")}
      title={isNamed ? name : <Skeleton className="h-5 w-40" />}
      description={email}
      footer={
        <>
          <Button asChild className="me-auto">
            <Link to={`${PRINCIPAL_PAGES[type]}/${encodeURIComponent(id)}`}>{t.fixed("drawerOpenPage")}</Link>
          </Button>
          <Actions key={id} id={id} onDeleted={handleDeleted} />
        </>
      }
    >
      <Content key={id} id={id} getAccessSection={getAccessSection} />
    </Drawer>
  );
}
