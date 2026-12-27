import { Button, InfoPopover } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { SUPPORT_PATH } from "../../../constants/SUPPORT_PATH.ts";
import { useOrganizationPluginPages } from "../../../hooks/useOrganizationPluginPages.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";

/**
 * Who can change the address of the organization, and the way to ask for it when a module offers a page with help.
 *
 * @returns The "i" beside the address.
 */
export function OrganizationAddressInfo(): JSX.Element {
  const t = useTenancyText();
  const hasSupport = useOrganizationPluginPages().some(({ path }) => path === SUPPORT_PATH);
  const contact = hasSupport ? (
    <Button asChild size="sm">
      <Link to={SUPPORT_PATH}>{t("addressContact")}</Link>
    </Button>
  ) : undefined;
  return (
    <InfoPopover title={t("addressInfoTitle")} actions={contact}>
      {t(hasSupport ? "addressInfo" : "addressInfoOperator")}
    </InfoPopover>
  );
}
