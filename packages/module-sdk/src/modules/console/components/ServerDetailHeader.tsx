import { Pencil, RotateCw } from "lucide-react";
import type { JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { CopyButton } from "../../components/components/CopyButton.tsx";
import { PageHeader } from "../../components/components/Page.tsx";
import { Code } from "../../components/components/Code.tsx";
import { toast } from "../../components/services/toast.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IServerDetailHeaderProps } from "../interfaces/IServerDetailHeaderProps.ts";
import { ServerStatusBadge } from "./ServerStatusBadge.tsx";

/**
 * The header of a server's page in the example console, with its name, status, ID and actions.
 *
 * @param props See {@link IServerDetailHeaderProps}.
 * @returns The page header.
 */
export function ServerDetailHeader({ server }: IServerDetailHeaderProps): JSX.Element {
  const t = useConsoleText();
  function handleRestart(): void {
    toast(t("console.serverDetailPage.restarted", { server: server.name }), { variant: "success" });
  }
  return (
    <PageHeader
      title={
        <span className="flex flex-wrap items-center gap-3">
          {server.name}
          <ServerStatusBadge status={server.status} />
        </span>
      }
      description={
        <span className="flex items-center gap-1">
          <Code>{server.id}</Code>
          <CopyButton
            value={server.id}
            label={t("console.serverDetailPage.copyServerId")}
            className="size-7"
          />
        </span>
      }
      actions={
        <>
          <Button onClick={handleRestart}>
            <RotateCw /> {t("console.serverDetailPage.restart")}
          </Button>
          <Button variant="primary">
            <Pencil /> {t("console.serverDetailPage.editServer")}
          </Button>
        </>
      }
    />
  );
}
