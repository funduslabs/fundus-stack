import { Tooltip } from "@fundusstack/module-sdk/components";
import { Cloud } from "lucide-react";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * A small, filled violet cloud after the name of a user who is managed
 * elsewhere, in a directory. Its tooltip explains what that means; screen
 * readers read it too, so the icon is no stop of its own for the keyboard.
 *
 * @returns The icon.
 */
export function SyncedUserIcon(): JSX.Element {
  const t = useDirectoryText();
  const explanation = t.fixed("membersManagedHint");
  return (
    <Tooltip content={explanation}>
      <span className="relative z-1 inline-flex shrink-0 text-external-fg">
        <Cloud aria-hidden="true" className="size-3 fill-current" />
        <span className="sr-only">{explanation}</span>
      </span>
    </Tooltip>
  );
}
