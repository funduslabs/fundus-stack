import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { IDENTITY_PROVIDERS_PATH } from "../../../constants/IDENTITY_PROVIDERS_PATH.ts";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderShellProps } from "../interfaces/IIdentityProviderShellProps.ts";

/**
 * The page of one identity provider, with the way back to the list.
 *
 * @param props The heading, the actions and the content.
 * @returns The page.
 */
export function IdentityProviderShell(props: IIdentityProviderShellProps): JSX.Element {
  const t = useIdentityProvidersText();
  const back = t("detailBack");
  return (
    <Page aria-busy={props.isBusy}>
      <PageHeader
        back={{ label: back, link: <Link to={IDENTITY_PROVIDERS_PATH} /> }}
        title={props.title}
        description={props.description}
        actions={props.actions}
      />
      {props.children}
    </Page>
  );
}
