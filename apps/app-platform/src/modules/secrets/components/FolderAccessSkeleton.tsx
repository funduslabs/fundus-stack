import {
  DataTable,
  Heading,
  type IDataTableColumn,
  type ISkeletonShape,
  Text,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";

/**
 * Who has which right on a folder, while the rights are read.
 *
 * @returns The heading and the table with placeholder rows.
 */
export function FolderAccessSkeleton(): JSX.Element {
  const t = useSecretsText();
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Heading level={2} size="sm">
          {t.fixed("accessTitle")}
        </Heading>
        <Text tone="muted" className="max-w-2xl">
          {t.fixed("accessDescription")}
        </Text>
      </div>
      <DataTable
        caption={t("accessTitle")}
        columns={[
          columnOf("name", t("columnsName")),
          columnOf("kind", t("accessKind")),
          columnOf("right", t("accessRight"), "badge"),
          columnOf("givenOn", t("accessGivenOn")),
        ]}
        rows={[]}
        getRowId={String}
        isLoading
        loadingRowCount={3}
      />
    </div>
  );
}

/**
 * A column that only ever shows placeholders.
 *
 * @param id Identifies the column.
 * @param header Its heading.
 * @param skeleton What its cells look like.
 * @returns The column.
 */
function columnOf(id: string, header: string, skeleton: ISkeletonShape = "text"): IDataTableColumn<string> {
  return { id, header, skeleton, cell: () => null };
}
