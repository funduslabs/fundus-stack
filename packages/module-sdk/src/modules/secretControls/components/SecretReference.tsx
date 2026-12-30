import { LockKeyhole } from "lucide-react";
import type { JSX } from "react";
import { Badge } from "../../components/components/Badge.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { cn } from "../../components/services/cn.ts";
import type { ISecretReferenceProps } from "../interfaces/ISecretReferenceProps.ts";
import { SecretPath } from "./SecretPath.tsx";
import { SecretStatusBadge } from "./SecretStatusBadge.tsx";

/**
 * A reference to a secret, shown as a chip: a lock, the folder path in grey,
 * the name in bold, the source and, unless it resolves, its status. It never
 * shows a value. Without access only the path shows, since the source and the
 * state of the secret are hidden from the viewer; so it does while the status
 * is `unknown`.
 *
 * @param props See {@link ISecretReferenceProps}.
 * @returns The chip.
 */
export function SecretReference({
  path,
  name,
  sourceLabel,
  status = "ok",
  className,
  ...props
}: ISecretReferenceProps): JSX.Element {
  const t = useUiTranslation();
  const hasAccess = status !== "noAccess";
  const isSourceShown = hasAccess && status !== "unknown";
  return (
    <span
      data-slot="secret-reference"
      data-status={status}
      className={cn(
        "inline-flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-sm border border-border bg-surface px-2 text-sm",
        className,
      )}
      {...props}
    >
      <LockKeyhole aria-hidden="true" className="size-3.5 shrink-0 text-fg-muted" />
      <SecretPath path={path} name={name} isMuted={!hasAccess} />
      {isSourceShown && (
        <Badge tone={sourceLabel === undefined ? "neutral" : "external"}>
          {sourceLabel ?? t.fixed("secretReference.internal")}
        </Badge>
      )}
      <SecretStatusBadge status={status} />
    </span>
  );
}
