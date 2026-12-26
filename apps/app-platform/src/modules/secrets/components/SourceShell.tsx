import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { SECRET_SOURCES_PATH } from "../../../constants/SECRET_SOURCES_PATH.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISourceShellProps } from "../interfaces/ISourceShellProps.ts";

/**
 * The page of a secret source with the way back to the list.
 *
 * @param props The heading, the actions and the content.
 * @returns The page.
 */
export function SourceShell({ title, actions, isBusy, children }: ISourceShellProps): JSX.Element {
  const t = useSecretsText();
  const back = { label: t("sourcesTitle"), link: <Link to={SECRET_SOURCES_PATH} /> };
  return (
    <Page aria-busy={isBusy}>
      <PageHeader back={back} title={title} actions={actions} />
      {children}
    </Page>
  );
}
