import { useQuestionTurn } from "@fundusstack/module-sdk/host";
import {
  Button,
  Card,
  CardHeader,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Text,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { ITourOfferDialogProps } from "../interfaces/ITourOfferDialogProps.ts";

/** Nobody opened the dialog: with the focus on a button, a key pressed for the page would answer it. */
function focusDialog(event: Event): void {
  event.preventDefault();
  if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus();
}

/**
 * The question whether somebody wants a tour or explores on their own. It
 * covers the page, so a question of a module waits until it is answered.
 *
 * @param props See {@link ITourOfferDialogProps}.
 * @returns The open dialog.
 */
export function TourOfferDialog({ tour, onAnswer }: ITourOfferDialogProps): JSX.Element {
  const { i18n } = useHost();
  useQuestionTurn({ isFirst: true });
  const handleOpenChange = (isOpen: boolean): void => {
    if (!isOpen) onAnswer("exploration");
  };
  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent onOpenAutoFocus={focusDialog}>
        <DialogHeader>
          <DialogTitle>{i18n.fixed("tours.question")}</DialogTitle>
          <DialogDescription>{i18n.fixed("tours.description")}</DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          <Card>
            <CardHeader title={tour.title} description={tour.description} />
          </Card>
          <Text tone="muted">{i18n.fixed("tours.later")}</Text>
        </DialogBody>
        <DialogFooter>
          <Button onClick={() => onAnswer("exploration")}>{i18n.fixed("tours.explore")}</Button>
          <Button variant="primary" onClick={() => onAnswer("tour")}>
            {i18n.fixed("tours.start")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
