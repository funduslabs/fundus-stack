import { useRequestedAction } from "@fundusstack/module-sdk";
import { Button, Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { type JSX, useState } from "react";
import { FeatureOffNotice } from "../../../components/FeatureOffNotice.tsx";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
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
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.connectSecretSources);
  const [isCreating, setIsCreating] = useState(false);
  function handleCreate(): void {
    setIsCreating(true);
  }
  useRequestedAction("create", handleCreate);
  return (
    <Page>
      <PageHeader
        back={{ label: t("title"), link: <Link to={SECRETS_PATH} /> }}
        title={t.fixed("sourcesTitle")}
        description={t.fixed("sourcesDescription")}
        actions={
          !isOff && (
            <Button variant="primary" onClick={handleCreate}>
              <Plus aria-hidden /> {t.fixed("sourceCreate")}
            </Button>
          )
        }
      />
      <FeatureOffNotice feature={PLATFORM_FEATURES.connectSecretSources} />
      <SourcesTable />
      <CreateSourceDialog isShown={isCreating && !isOff} onOpenChange={setIsCreating} />
    </Page>
  );
}
