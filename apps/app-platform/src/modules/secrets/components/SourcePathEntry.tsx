import { Folder, LockKeyhole } from "lucide-react";
import type { JSX } from "react";
import type { ISourcePathEntryProps } from "../interfaces/ISourcePathEntryProps.ts";
import { joinPath } from "../services/joinPath.ts";

/**
 * One entry of a secret source: a folder as a button that opens it, a secret as text.
 *
 * @param props The entry, the open path and what opens a folder.
 * @returns The item of the list.
 */
export function SourcePathEntry({ entry, path, onPathChange }: ISourcePathEntryProps): JSX.Element {
  const { kind, name = entry.id, isBindable } = entry.attributes;
  const row = "flex w-full items-center gap-2 rounded-sm px-3 py-1.5 text-start text-base";
  function handleOpen(): void {
    onPathChange(joinPath(path, name));
  }
  if (kind === "folder" && isBindable !== false) {
    return (
      <li>
        <button
          type="button"
          className={`${row} text-fg hover:bg-surface-sunken focus-ring`}
          onClick={handleOpen}
        >
          <Folder aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
          {name}
        </button>
      </li>
    );
  }
  const Icon = kind === "folder" ? Folder : LockKeyhole;
  return (
    <li className={`${row} text-fg-muted`}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      <span className="truncate font-mono">{name}</span>
    </li>
  );
}
