import type { FormEvent, RefObject } from "react";

/** What saves the draft of the organisation's settings. */
export interface IOrganizationDraftSave {
  /** The element of the form. */
  readonly element: RefObject<HTMLFormElement | null>;
  /** Whether a save runs. */
  readonly isSaving: boolean;
  /** Why the last save was refused, or `null`. */
  readonly error: Error | null;
  /** Saves the draft, unless its name is missing. */
  readonly submit: (event: FormEvent) => void;
  /** Saves the draft like `submit`; `false` if the name is missing, which the form then shows, or it was refused. */
  readonly save: () => Promise<boolean>;
  /** Forgets the refusal. */
  readonly reset: () => void;
}
