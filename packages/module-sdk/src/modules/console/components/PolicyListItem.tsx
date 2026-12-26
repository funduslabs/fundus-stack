import type { JSX } from "react";
import { Badge } from "../../components/components/Badge.tsx";
import { POLICY_MODE_LABEL } from "../constants/POLICY_MODE_LABEL.ts";
import { POLICY_MODE_TONE } from "../constants/POLICY_MODE_TONE.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IPolicyListItemProps } from "../interfaces/IPolicyListItemProps.ts";

/**
 * A policy in the example console's list of policies; it selects the policy.
 *
 * @param props See {@link IPolicyListItemProps}.
 * @returns The button with the policy's name, mode, description and figures.
 */
export function PolicyListItem({ policy, isSelected, onSelect }: IPolicyListItemProps): JSX.Element {
  const t = useConsoleText();
  function handleClick(): void {
    onSelect(policy.id);
  }
  return (
    <button
      type="button"
      aria-current={isSelected ? "true" : undefined}
      onClick={handleClick}
      className="flex w-full flex-col gap-2 rounded-xl border border-border bg-surface p-4 text-start shadow-card transition-[border-color,box-shadow] hover:border-border-strong focus-ring aria-[current=true]:border-accent aria-[current=true]:inset-ring-1 aria-[current=true]:inset-ring-accent"
    >
      <span className="flex items-start justify-between gap-3">
        <span className="text-md font-display font-medium tracking-display">{policy.name}</span>
        <Badge tone={POLICY_MODE_TONE[policy.mode]} className="shrink-0">
          {t(POLICY_MODE_LABEL[policy.mode])}
        </Badge>
      </span>
      <span className="text-base text-fg-muted">{policy.description}</span>
      <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-fg-muted">
        <span>{policy.scope}</span>
        <span className="tabular-nums">
          {policy.decisions24h.toLocaleString("en")} {t("console.policiesPage.decisions")}
        </span>
        <span className="tabular-nums">
          {policy.blocked24h.toLocaleString("en")} {t("console.policiesPage.blocked")}
        </span>
      </span>
    </button>
  );
}
