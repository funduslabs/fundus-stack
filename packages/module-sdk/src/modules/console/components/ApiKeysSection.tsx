import { Plus } from "lucide-react";
import type { JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { PageSection } from "../../components/components/Page.tsx";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/components/Table.tsx";
import { API_KEYS } from "../constants/API_KEYS.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";

/**
 * The API keys section of the example console's settings.
 *
 * @returns The section with the table of keys.
 */
export function ApiKeysSection(): JSX.Element {
  const t = useConsoleText();
  return (
    <PageSection
      title={t("console.settingsPage.apiKeys")}
      description={t("console.settingsPage.forCiPipelinesAndIntegrations")}
      actions={
        <Button size="sm">
          <Plus /> {t("console.settingsPage.createKey")}
        </Button>
      }
    >
      <Table>
        <TableCaption className="sr-only">{t("console.settingsPage.apiKeys")}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>{t("console.settingsPage.name")}</TableHead>
            <TableHead>{t("console.settingsPage.key")}</TableHead>
            <TableHead>{t("console.settingsPage.created")}</TableHead>
            <TableHead>{t("console.settingsPage.lastUsed")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {API_KEYS.map((key) => (
            <TableRow key={key.id}>
              <TableCell className="font-medium">{key.name}</TableCell>
              <TableCell>
                <span className="font-mono text-sm text-fg-muted">
                  {t("console.settingsPage.maskedKey", { prefix: key.prefix })}
                </span>
              </TableCell>
              <TableCell className="text-fg-muted">{key.created}</TableCell>
              <TableCell className="text-fg-muted">{key.lastUsed}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </PageSection>
  );
}
