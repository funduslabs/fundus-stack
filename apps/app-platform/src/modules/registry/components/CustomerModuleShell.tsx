import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { MODULES_AND_SERVICES_PATH } from "../../../constants/MODULES_AND_SERVICES_PATH.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerModuleShellProps } from "../interfaces/ICustomerModuleShellProps.ts";

/**
 * The page of one customer module, with the way back to the modules.
 *
 * @param props The heading, the actions and the content.
 * @returns The page.
 */
export function CustomerModuleShell({ title, actions, children }: ICustomerModuleShellProps): JSX.Element {
  const t = useRegistryText();
  return (
    <Page>
      <PageHeader
        back={{ label: t("pageTitle"), link: <Link to={MODULES_AND_SERVICES_PATH} /> }}
        title={title}
        actions={actions}
      />
      {children}
    </Page>
  );
}
