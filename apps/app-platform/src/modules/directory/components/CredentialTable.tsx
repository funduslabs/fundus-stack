import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ICredentialTableProps } from "../interfaces/ICredentialTableProps.ts";

/**
 * The credentials of one kind as a table, with an action per row when the viewer may act.
 *
 * @param props The credentials, the columns and how to show a row.
 * @returns The table.
 */
export function CredentialTable<TAttributes>({
  title,
  columns,
  items,
  getCells,
  getAction,
}: ICredentialTableProps<TAttributes>): JSX.Element {
  const { i18n } = useHost();
  return (
    <Table>
      <TableCaption className="sr-only">{title}</TableCaption>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column}>{column}</TableHead>
          ))}
          {getAction && <TableHead className="text-end">{i18n.t("common.actions")}</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id}>
            {getCells(item).map((cell, index) => (
              <TableCell key={columns[index]} className={index === 0 ? "font-medium" : "text-fg-muted"}>
                {cell}
              </TableCell>
            ))}
            {getAction && <TableCell className="text-end">{getAction(item)}</TableCell>}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
