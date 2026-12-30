import type { JSX } from "react";
import type { IFieldSkeletonProps } from "../interfaces/IFieldSkeletonProps.ts";
import { cn } from "../services/cn.ts";
import { Skeleton } from "./Skeleton.tsx";

/**
 * A vertical `Field` while its value loads: the label and the help text as they will be, with a placeholder for the
 * control.
 *
 * @param props See {@link IFieldSkeletonProps}.
 * @returns The field without a control.
 */
export function FieldSkeleton({ label, description, controlClassName }: IFieldSkeletonProps): JSX.Element {
  return (
    <div data-slot="field-skeleton" className="flex flex-col gap-2">
      <span className="text-base font-medium text-fg">{label}</span>
      <Skeleton className={cn("h-9 w-full", controlClassName)} />
      {description && <p className="text-sm text-fg-muted">{description}</p>}
    </div>
  );
}
