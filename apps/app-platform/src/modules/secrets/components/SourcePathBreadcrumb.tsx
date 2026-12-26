import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISourcePathBrowserProps } from "../interfaces/ISourcePathBrowserProps.ts";
import { folderNameOf } from "../services/folderNameOf.ts";
import { folderPathsTo } from "../services/folderPathsTo.ts";
import { SourcePathLevel } from "./SourcePathLevel.tsx";

/**
 * The way from the top level of a secret source to the open path, each level a button.
 *
 * @param props The open path and what opens another one.
 * @returns The breadcrumb.
 */
export function SourcePathBreadcrumb({ path, onPathChange }: ISourcePathBrowserProps): JSX.Element {
  const t = useSecretsText();
  const nameOf = (level: string): string =>
    level === "/" ? t("createFolderSourceTop") : folderNameOf(level);
  const paths = folderPathsTo(path);
  return (
    <Breadcrumb aria-label={t("createFolderSourcePath")}>
      <BreadcrumbList>
        {paths.slice(0, -1).map((level) => (
          <SourcePathLevel key={level} level={level} name={nameOf(level)} onPathChange={onPathChange} />
        ))}
        <BreadcrumbItem>
          <BreadcrumbPage>{nameOf(path)}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
