import type { JSX } from "react";
import { useSecretsAddress } from "../hooks/useSecretsAddress.ts";
import { SecretBrowser } from "./SecretBrowser.tsx";
import { SecretPage } from "./SecretPage.tsx";

/**
 * The secrets of the organization: a browser of folders, or the page of the
 * secret that `?reference=secret://…` names. Everybody can open it; what it
 * shows depends on the user's rights on folders.
 *
 * @returns The page.
 */
export function SecretsPage(): JSX.Element {
  const { reference, path } = useSecretsAddress();
  // A key per address: nothing of one secret or folder, least of all a revealed value, outlives it.
  if (reference !== undefined) return <SecretPage key={reference} reference={reference} />;
  return <SecretBrowser key={path} path={path} />;
}
