import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IModuleRowState } from "../interfaces/IModuleRowState.ts";
import type { IModuleStateBadgeProps } from "../interfaces/IModuleStateBadgeProps.ts";

/** The tone and the text of each state. */
const BADGES = {
  active: { tone: "success", text: "modulesStateActive" },
  off: { tone: "neutral", text: "modulesStateOff" },
  loading: { tone: "info", text: "modulesStateLoading" },
  unavailable: { tone: "warning", text: "modulesStateUnavailable" },
  defective: { tone: "danger", text: "modulesStateDefective" },
  nextLoad: { tone: "info", text: "modulesStateNextLoad" },
} as const satisfies Record<IModuleRowState, { tone: string; text: string }>;

/**
 * The state of a module as this page found it.
 *
 * @param props The state.
 * @returns The badge.
 */
export function ModuleStateBadge({ state }: IModuleStateBadgeProps): JSX.Element {
  const t = useRegistryText();
  const { tone, text } = BADGES[state];
  return (
    <Badge tone={tone} hasDot>
      {t.fixed(text)}
    </Badge>
  );
}
