import type { FormEvent } from "react";
import type { ISourceDraft } from "./ISourceDraft.ts";
import type { ISourceFieldErrors } from "./ISourceFieldErrors.ts";

/** The state of the form of a secret source. */
export interface ISourceForm {
  /** What the form holds. */
  readonly draft: ISourceDraft;
  /** Whether the URL leads to an address that accepts only callers with a client certificate. */
  readonly isMtlsRequired: boolean;
  /** Changes a part of it. */
  readonly change: (changes: Partial<ISourceDraft>) => void;
  /** What the platform refused, by field. */
  readonly errors: ISourceFieldErrors;
  /** What is wrong with the entries now; the fields decide when to show it. */
  readonly problems: ISourceFieldErrors;
  /** Why the platform refused it, when that is no field's fault. */
  readonly failure: string | undefined;
  /** Whether it is being sent. */
  readonly isPending: boolean;
  /** Checks the form and sends it. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}
