import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Page,
  PageHeader,
} from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { IDENTITY_PROVIDERS_PATH } from "../../../constants/IDENTITY_PROVIDERS_PATH.ts";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderShellProps } from "../interfaces/IIdentityProviderShellProps.ts";

/**
 * The page of one identity provider, with the breadcrumb and the way back to the list.
 *
 * @param props The breadcrumb's last entry, the heading, the actions and the content.
 * @returns The page.
 */
export function IdentityProviderShell(props: IIdentityProviderShellProps): JSX.Element {
  const t = useIdentityProvidersText();
  const back = t("detailBack");
  const breadcrumb = (
    <Breadcrumb aria-label={back}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to={IDENTITY_PROVIDERS_PATH}>{back}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{props.current}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
  return (
    <Page aria-busy={props.isBusy}>
      <PageHeader
        breadcrumb={breadcrumb}
        back={{ label: back, link: <Link to={IDENTITY_PROVIDERS_PATH} /> }}
        title={props.title}
        description={props.description}
        actions={props.actions}
      />
      {props.children}
    </Page>
  );
}
