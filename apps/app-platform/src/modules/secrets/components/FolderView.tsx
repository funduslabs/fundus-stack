import { Tabs, TabsContent, TabsList, TabsTrigger } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { SECRETS_PATH } from "../../../constants/SECRETS_PATH.ts";
import { useSecretsAddress } from "../hooks/useSecretsAddress.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IOpenFolderProps } from "../interfaces/IOpenFolderProps.ts";
import { folderSearchOf } from "../services/folderSearchOf.ts";
import { FolderAccess } from "./FolderAccess.tsx";
import { FolderContents } from "./FolderContents.tsx";

/**
 * The open folder: its contents and, for whoever manages it, who has access.
 * Rights are given on folders of the platform, so a level inside a secret
 * source has no Access tab.
 *
 * @param props The open folder.
 * @returns The table, or the tabs.
 */
export function FolderView({ open }: IOpenFolderProps): JSX.Element {
  const t = useSecretsText();
  const { tab } = useSecretsAddress();
  const navigate = useNavigate();
  const { path, folder, rights } = open;
  if (folder === undefined || folder.attributes.path !== path || !rights.includes("manage"))
    return <FolderContents open={open} />;
  function handleTabChange(next: string): void {
    void navigate({
      to: SECRETS_PATH,
      search: folderSearchOf(path, next === "access" ? "access" : "contents"),
      replace: true,
    });
  }
  return (
    <Tabs value={tab} onValueChange={handleTabChange}>
      <TabsList>
        <TabsTrigger value="contents">{t.fixed("tabsContents")}</TabsTrigger>
        <TabsTrigger value="access">{t.fixed("tabsAccess")}</TabsTrigger>
      </TabsList>
      <TabsContent value="contents">
        <FolderContents open={open} />
      </TabsContent>
      <TabsContent value="access">
        <FolderAccess folder={folder} />
      </TabsContent>
    </Tabs>
  );
}
