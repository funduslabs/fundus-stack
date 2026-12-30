import type { FormEvent, RefObject } from "react";
import type { IIdentityProviderDraft } from "./IIdentityProviderDraft.ts";
import type { IIdentityProviderFieldErrors } from "./IIdentityProviderFieldErrors.ts";

/** The state of the form of an identity provider (`useIdentityProviderForm`). */
export interface IIdentityProviderForm {
  /** What the form holds. */
  readonly draft: IIdentityProviderDraft;
  /** The errors by field. */
  readonly errors: IIdentityProviderFieldErrors;
  /** What is wrong with the entries now; the fields decide when to show it. */
  readonly problems: IIdentityProviderFieldErrors;
  /** Why saving failed, when no field is to blame. */
  readonly failure: string | undefined;
  /** Whether the platform has not answered yet. */
  readonly isPending: boolean;
  /** The form, whose first invalid field gets focus. */
  readonly formRef: RefObject<HTMLFormElement | null>;
  /** Takes a change of the draft. */
  readonly handleChange: (draft: IIdentityProviderDraft) => void;
  /** Checks and sends the draft. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}
