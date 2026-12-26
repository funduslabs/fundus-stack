import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { CUSTOMER_SERVICES_PATH } from "../constants/CUSTOMER_SERVICES_PATH.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerServiceShellProps } from "../interfaces/ICustomerServiceShellProps.ts";

/**
 * The page of one customer service, with the way back to the list.
 *
 * @param props The heading, the actions and the content.
 * @returns The page.
 */
export function CustomerServiceShell({ title, actions, children }: ICustomerServiceShellProps): JSX.Element {
  const t = useRegistryText();
  return (
    <Page>
      <PageHeader
        back={{ label: t("back"), link: <Link to={CUSTOMER_SERVICES_PATH} /> }}
        title={title}
        actions={actions}
      />
      {children}
    </Page>
  );
}
