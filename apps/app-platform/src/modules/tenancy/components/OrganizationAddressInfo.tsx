import { Button, InfoPopover } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { SUPPORT_PATH } from "../../../constants/SUPPORT_PATH.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";

/**
 * Who can change the address of the organization, and the way to ask for it.
 *
 * @returns The "i" beside the address.
 */
export function OrganizationAddressInfo(): JSX.Element {
  const t = useTenancyText();
  const contact = (
    <Button asChild size="sm">
      <Link to={SUPPORT_PATH}>{t("addressContact")}</Link>
    </Button>
  );
  return (
    <InfoPopover title={t("addressInfoTitle")} actions={contact}>
      {t("addressInfo")}
    </InfoPopover>
  );
}
