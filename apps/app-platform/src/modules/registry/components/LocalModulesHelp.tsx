import { Alert, Code } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * What to check when a local module does not answer: its development
 * server, the browser's permission for the local network, and in Safari an
 * `https` address.
 *
 * @returns The note.
 */
export function LocalModulesHelp(): JSX.Element {
  const t = useRegistryText();
  return (
    <Alert tone="neutral" title={t("localModulesHelpTitle")}>
      <ol className="list-decimal space-y-1 pl-5">
        <li>
          {t("localModulesHelpServer")} <Code>{location.origin}</Code>
        </li>
        <li>{t("localModulesHelpPermission")}</li>
        <li>{t("localModulesHelpSafari")}</li>
        <li>{t("localModulesHelpReload")}</li>
      </ol>
    </Alert>
  );
}
