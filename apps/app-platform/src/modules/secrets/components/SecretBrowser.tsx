import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import { type JSX, useState } from "react";
import { FeatureOffNotice } from "../../../components/FeatureOffNotice.tsx";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { MIN_SEARCH_LENGTH } from "../../../constants/MIN_SEARCH_LENGTH.ts";
import { useDebounced } from "../../../hooks/useDebounced.ts";
import { useOpenFolder } from "../hooks/useOpenFolder.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretBrowserProps } from "../interfaces/ISecretBrowserProps.ts";
import { BrowserContent } from "./BrowserContent.tsx";
import { FolderActions } from "./FolderActions.tsx";
import { FolderBreadcrumb } from "./FolderBreadcrumb.tsx";
import { SecretSearch } from "./SecretSearch.tsx";
import { SourceNotice } from "./SourceNotice.tsx";

/** Milliseconds without typing before the platform is asked. */
const SEARCH_DELAY_MS = 200;

/**
 * A file browser of the secrets: the way to the open folder above its
 * folders and secrets, a search in every folder, and the actions the user
 * has a right to.
 *
 * @param props The path of the folder to open.
 * @returns The page.
 */
export function SecretBrowser({ path }: ISecretBrowserProps): JSX.Element {
  const t = useSecretsText();
  const state = useOpenFolder(path);
  const [text, setText] = useState("");
  const search = useDebounced(text.trim(), SEARCH_DELAY_MS);
  // An emptied field shows the folder at once, not after the delay.
  const isSearching = Math.min(text.trim().length, search.length) >= MIN_SEARCH_LENGTH;
  return (
    <Page>
      <PageHeader
        title={t.fixed("title")}
        description={t.fixed("description")}
        actions={state.open && <FolderActions open={state.open} />}
      />
      {state.open?.entryPath === undefined && state.open?.rights.includes("write") && (
        <FeatureOffNotice feature={PLATFORM_FEATURES.storeSecrets} />
      )}
      <div className="flex flex-col gap-4">
        <SecretSearch value={text} onChange={setText} />
        <FolderBreadcrumb path={path} />
        {state.open && <SourceNotice open={state.open} />}
        <BrowserContent state={state} search={isSearching ? search : undefined} />
      </div>
    </Page>
  );
}
