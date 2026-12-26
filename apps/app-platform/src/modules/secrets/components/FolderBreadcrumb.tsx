import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import { Fragment, type JSX } from "react";
import { SECRETS_PATH } from "../../../constants/SECRETS_PATH.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IFolderBreadcrumbProps } from "../interfaces/IFolderBreadcrumbProps.ts";
import { folderNameOf } from "../services/folderNameOf.ts";
import { folderPathsTo } from "../services/folderPathsTo.ts";
import { folderSearchOf } from "../services/folderSearchOf.ts";

/**
 * The way from the root folder to the open one, each folder a link.
 *
 * @param props The path of the open folder.
 * @returns The breadcrumb.
 */
export function FolderBreadcrumb({ path }: IFolderBreadcrumbProps): JSX.Element {
  const t = useSecretsText();
  const nameOf = (folder: string): string => (folder === "/" ? t("breadcrumbRoot") : folderNameOf(folder));
  const paths = folderPathsTo(path);
  return (
    <Breadcrumb aria-label={t("breadcrumb")}>
      <BreadcrumbList>
        {paths.slice(0, -1).map((folder) => (
          <Fragment key={folder}>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to={SECRETS_PATH} search={folderSearchOf(folder)}>
                  {nameOf(folder)}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </Fragment>
        ))}
        <BreadcrumbItem>
          <BreadcrumbPage>{nameOf(paths.at(-1) ?? "/")}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
