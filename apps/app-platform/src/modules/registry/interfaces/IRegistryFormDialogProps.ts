import type { FormEvent, ReactNode, RefObject } from "react";

/** Props of `RegistryFormDialog`. */
export interface IRegistryFormDialogProps {
  /** Whether the dialog is open. */
  readonly isOpen: boolean;
  /** Closes the dialog; never called while the platform has not answered. */
  readonly onClose: () => void;
  /** The control focus goes back to; without it the one that had the focus before. */
  readonly returnFocusTo?: RefObject<HTMLElement | null>;
  /** The title of the dialog. */
  readonly title: ReactNode;
  /** What the form does. */
  readonly description: ReactNode;
  /** The label of the button that sends the form. */
  readonly submit: ReactNode;
  /** The title of a failure that is no field's. */
  readonly failureTitle: ReactNode;
  /** The form element, for focus, its failure and what sends it. */
  readonly form: {
    readonly form: RefObject<HTMLFormElement | null>;
    readonly failure: string | undefined;
    readonly isPending: boolean;
    readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
  };
  /** The fields. */
  readonly children: ReactNode;
  /** A question above the form before it is sent. */
  readonly question?: ReactNode;
}
