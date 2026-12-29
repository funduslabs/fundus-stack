import type { JSX, MouseEvent } from "react";
import { usePlatformRuntime } from "../../../hooks/usePlatformRuntime.ts";
import { Button } from "../../components/components/Button.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { useSupportTarget } from "../hooks/useSupportTarget.ts";
import type { ISupportButtonProps } from "../interfaces/ISupportButtonProps.ts";
import { limitedSupportRequest } from "../services/limitedSupportRequest.ts";
import { supportHrefOf } from "../services/supportHrefOf.ts";

/**
 * The button to the help of the installation, for every page of the host and
 * of the modules. The page says what the request is about and nothing else:
 * whether a dialog of a module opens, a mail or a chat is decided by the
 * installation. Without any help it renders nothing.
 *
 * ```tsx
 * <SupportButton subject="Import failed" message={`Import ${id} stopped with "${code}".`} />
 * ```
 *
 * It is a link, so it opens in a new tab as every link does; with a module
 * that is the page `/support` with the same request.
 *
 * @param props See {@link ISupportButtonProps}.
 * @returns The link, as a button, or `null` without help.
 */
export function SupportButton(props: ISupportButtonProps): JSX.Element | null {
  const { subject, message, children, ...button } = props;
  const t = useUiTranslation();
  const { support } = usePlatformRuntime();
  const target = useSupportTarget();
  if (target.kind === "none") return null;
  const request = { subject, message };
  const isModule = target.kind === "module";
  const handleClick = (event: MouseEvent): void => {
    // With a modifier key the browser opens the page in a new tab or window.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    support.open(limitedSupportRequest(request));
  };
  return (
    <Button asChild {...button}>
      <a
        href={supportHrefOf({ target, request })}
        {...(isModule ? { onClick: handleClick } : { target: "_blank", rel: "noopener noreferrer" })}
      >
        {children ?? t.fixed("supportButton.label")}
      </a>
    </Button>
  );
}
