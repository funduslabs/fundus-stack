import { SupportButton, useSupport } from "@fundusstack/module-sdk";
import { InfoPopover } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useTenancyText } from "../hooks/useTenancyText.ts";

/**
 * Who can change the address of the organization, and the way to ask for it when the installation offers help.
 *
 * @returns The "i" beside the address.
 */
export function OrganizationAddressInfo(): JSX.Element {
  const t = useTenancyText();
  const { isAvailable } = useSupport();
  const contact = isAvailable ? (
    <SupportButton size="sm" subject={t("addressContactSubject")}>
      {t.fixed("addressContact")}
    </SupportButton>
  ) : undefined;
  return (
    <InfoPopover title={t.fixed("addressInfoTitle")} actions={contact}>
      {t.fixed(isAvailable ? "addressInfo" : "addressInfoOperator")}
    </InfoPopover>
  );
}
