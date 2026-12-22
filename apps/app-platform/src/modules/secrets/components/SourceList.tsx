import { useRequestedAction } from "@fundusstack/module-sdk";
import { Button, Page, PageHeader } from "@fundusstack/ui";
import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { type JSX, useState } from "react";
import { SECRETS_PATH } from "../../../constants/SECRETS_PATH.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import { CreateSourceDialog } from "./CreateSourceDialog.tsx";
import { SourcesTable } from "./SourcesTable.tsx";

/**
 * The list of secret sources and the dialog that registers one.
 *
 * @returns The page.
 */
export function SourceList(): JSX.Element {
  const t = useSecretsText();
  const [isCreating, setIsCreating] = useState(false);
  function handleCreate(): void {
    setIsCreating(true);
  }
  useRequestedAction("create", handleCreate);
  return (
    <Page>
      <PageHeader
        back={{ label: t("title"), link: <Link to={SECRETS_PATH} /> }}
        title={t("sourcesTitle")}
        description={t("sourcesDescription")}
        actions={
          <Button variant="primary" onClick={handleCreate}>
            <Plus aria-hidden /> {t("sourceCreate")}
          </Button>
        }
      />
      <SourcesTable />
      <CreateSourceDialog isShown={isCreating} onOpenChange={setIsCreating} />
    </Page>
  );
}
