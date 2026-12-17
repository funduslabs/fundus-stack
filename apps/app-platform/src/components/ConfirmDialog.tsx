import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@fundusstack/ui";
import { useId, useState } from "react";
import { useHost } from "../providers/HostProvider.tsx";
import { useReturnFocus } from "../hooks/useRowReturnFocus.ts";

/** What a confirmation asks and what it does. */
export interface Confirmation {
  readonly title: string;
  readonly description: string;
  /** Facts that identify what is changed, e.g. a client id; shown below the description. */
  readonly details?: readonly string[];
  readonly confirm: string;
  readonly danger?: boolean;
  /** The change; the dialog stays open while it runs and closes afterwards. */
  readonly run: () => Promise<void>;
}

/**
 * Asks before a change of an application (`AlertDialog` of
 * `@fundusstack/ui`). Open while `confirmation` is set; `onClose` clears it.
 * The confirm button cannot be pressed twice; closing gives focus back.
 */
export function ConfirmDialog({
  confirmation,
  onClose,
}: {
  confirmation: Confirmation | undefined;
  onClose: () => void;
}) {
  const { i18n } = useHost();
  const [running, setRunning] = useState(false);
  const focus = useReturnFocus();
  const descriptionId = useId();
  const detailsId = useId();
  const run = () => {
    if (confirmation === undefined || running) return;
    setRunning(true);
    void confirmation.run().finally(() => {
      setRunning(false);
      onClose();
    });
  };
  return (
    <AlertDialog
      open={confirmation !== undefined}
      onOpenChange={(open) => {
        if (!open && !running) onClose();
      }}
    >
      {confirmation !== undefined && (
        <AlertDialogContent
          {...focus}
          aria-describedby={confirmation.details?.length ? `${descriptionId} ${detailsId}` : descriptionId}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmation.title}</AlertDialogTitle>
            <AlertDialogDescription id={descriptionId}>{confirmation.description}</AlertDialogDescription>
          </AlertDialogHeader>
          {confirmation.details !== undefined && confirmation.details.length > 0 && (
            <ul id={detailsId} className="flex flex-col gap-1 text-sm text-fg-muted">
              {confirmation.details.map((detail) => (
                <li key={detail} className="break-all">
                  {detail}
                </li>
              ))}
            </ul>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={running}>{i18n.t("admin.back")}</AlertDialogCancel>
            <AlertDialogAction
              variant={confirmation.danger === true ? "danger" : "primary"}
              aria-disabled={running || undefined}
              onClick={(event) => {
                // Stays open until the change is done.
                event.preventDefault();
                run();
              }}
            >
              {confirmation.confirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      )}
    </AlertDialog>
  );
}
