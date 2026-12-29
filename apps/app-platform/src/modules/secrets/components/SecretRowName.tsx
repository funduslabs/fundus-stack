import { Badge, Link, TableCellText } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import { Folder, LockKeyhole } from "lucide-react";
import type { JSX } from "react";
import { SECRETS_PATH } from "../../../constants/SECRETS_PATH.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretRowNameProps } from "../interfaces/ISecretRowNameProps.ts";
import { rowSearchOf } from "../services/rowSearchOf.ts";

/**
 * The name of a folder or secret as a link to it, with an icon for its kind.
 * An entry of a source that no reference can name is text, marked as not bindable.
 *
 * @param props The row, and whether to show where it is.
 * @returns The content of the cell.
 */
export function SecretRowName({ row, isPathShown }: ISecretRowNameProps): JSX.Element {
  const t = useSecretsText();
  const search = rowSearchOf(row);
  const Icon = row.kind === "folder" ? Folder : LockKeyhole;
  const name =
    search === undefined ? (
      <span className="text-fg-muted">{row.name}</span>
    ) : (
      <Link asChild>
        <RouterLink to={SECRETS_PATH} search={search}>
          {row.name}
        </RouterLink>
      </Link>
    );
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Icon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
      <span className="sr-only">{t.fixed(row.kind === "folder" ? "kindFolder" : "kindSecret")}</span>
      <TableCellText
        shouldTruncate
        title={<span className={row.kind === "secret" ? "font-mono" : undefined}>{name}</span>}
        {...(isPathShown && { description: row.path })}
      />
      {search === undefined && <Badge>{t.fixed("notBindable")}</Badge>}
    </span>
  );
}
