import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { SECRETS_PATH } from "../../../constants/SECRETS_PATH.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretShellProps } from "../interfaces/ISecretShellProps.ts";
import { folderSearchOf } from "../services/folderSearchOf.ts";

/**
 * The page of a secret with the way back to its folder.
 *
 * @param props The folder, the heading, the actions and the content.
 * @returns The page.
 */
export function SecretShell({ path, title, actions, isBusy, children }: ISecretShellProps): JSX.Element {
  const t = useSecretsText();
  const back = {
    label: path === "/" ? t("detailBack") : path,
    link: <Link to={SECRETS_PATH} search={folderSearchOf(path)} />,
  };
  return (
    <Page aria-busy={isBusy}>
      <PageHeader back={back} title={title} actions={actions} />
      {children}
    </Page>
  );
}
