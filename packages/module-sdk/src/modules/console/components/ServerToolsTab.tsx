import type { JSX } from "react";
import { Card } from "../../components/components/Card.tsx";
import {
  Table,
  TableBody,
  TableCaption,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/components/Table.tsx";
import { TOOLS } from "../constants/TOOLS.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IServerToolsTabProps } from "../interfaces/IServerToolsTabProps.ts";
import { ToolRow } from "./ToolRow.tsx";

/**
 * The tools tab of a server's page in the example console.
 *
 * @param props See {@link IServerToolsTabProps}.
 * @returns The table of the server's tools.
 */
export function ServerToolsTab({ server }: IServerToolsTabProps): JSX.Element {
  const t = useConsoleText();
  return (
    <Card>
      <Table>
        <TableCaption className="sr-only">
          {t("console.serverDetailPage.toolsOf")} {server.name}
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>{t("console.serverDetailPage.tool")}</TableHead>
            <TableHead>{t("console.serverDetailPage.description")}</TableHead>
            <TableHead>{t("console.serverDetailPage.access")}</TableHead>
            <TableHead className="text-end">{t("console.serverDetailPage.calls30D")}</TableHead>
            <TableHead className="text-end">{t("console.serverDetailPage.p95")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {TOOLS.map((tool) => (
            <ToolRow key={tool.name} tool={tool} />
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
