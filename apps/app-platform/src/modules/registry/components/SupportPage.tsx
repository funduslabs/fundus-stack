import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { SupportContact } from "./SupportContact.tsx";
import { SupportDetails } from "./SupportDetails.tsx";

/**
 * Support (`/organization/support`): whom to ask for help or for a product,
 * and the technical details to send along.
 *
 * @returns The page.
 */
export function SupportPage(): JSX.Element {
  const t = useRegistryText();
  return (
    <Page>
      <PageHeader title={t("supportTitle")} description={t("supportDescription")} />
      <div className="flex flex-col gap-4">
        <SupportContact />
        <SupportDetails />
      </div>
    </Page>
  );
}
