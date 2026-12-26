import type { JSX } from "react";
import { Badge } from "../../components/components/Badge.tsx";
import { TableCell, TableRow } from "../../components/components/Table.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IToolRowProps } from "../interfaces/IToolRowProps.ts";

/**
 * One tool in the table of a server's tools in the example console.
 *
 * @param props See {@link IToolRowProps}.
 * @returns The table row.
 */
export function ToolRow({ tool }: IToolRowProps): JSX.Element {
  const t = useConsoleText();
  return (
    <TableRow>
      <TableCell className="font-mono text-sm">{tool.name}</TableCell>
      <TableCell className="text-fg-muted">{tool.description}</TableCell>
      <TableCell>
        <Badge tone={tool.access === "write" ? "warning" : "neutral"}>{tool.access}</Badge>
      </TableCell>
      <TableCell className="text-end tabular-nums">{tool.calls.toLocaleString("en")}</TableCell>
      <TableCell className="text-end text-fg-muted tabular-nums">
        {tool.p95.toLocaleString("en")} {t("console.serverDetailPage.ms")}
      </TableCell>
    </TableRow>
  );
}
