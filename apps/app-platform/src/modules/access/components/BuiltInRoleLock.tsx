import { Tooltip } from "@fundusstack/module-sdk/components";
import { Lock } from "lucide-react";
import type { JSX } from "react";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * A small lock that marks a built-in role. Its tooltip explains what that
 * means; screen readers read it too, so the lock is no stop of its own for the keyboard.
 *
 * @returns The lock.
 */
export function BuiltInRoleLock(): JSX.Element {
  const t = useAccessText();
  const explanation = t.fixed("rolesBuiltInTooltip");
  return (
    <Tooltip content={explanation}>
      <span className="inline-flex text-fg-muted">
        <Lock aria-hidden="true" className="size-3.5" />
        <span className="sr-only">{explanation}</span>
      </span>
    </Tooltip>
  );
}
