import { Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { ISecuritySwitchProps } from "../interfaces/ISecuritySwitchProps.ts";

/**
 * A `SecuritySwitch` while its state is read.
 *
 * @param props The label and the description, which are known already.
 * @returns Both texts with the placeholder of the switch.
 */
export function SecuritySwitchSkeleton({
  label,
  description,
}: Pick<ISecuritySwitchProps, "label" | "description">): JSX.Element {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-base text-fg">{label}</span>
        <p className="text-sm text-fg-muted">{description}</p>
      </div>
      <Skeleton className="h-5 w-9 shrink-0 rounded-full" />
    </div>
  );
}
