import type { FormEvent } from "react";
import type { ILocalModuleDraft } from "./ILocalModuleDraft.ts";
import type { ILocalModuleDraftErrors } from "./ILocalModuleDraftErrors.ts";

/** The state of the development section's form. */
export interface ILocalModuleForm {
  /** The slug and address as typed. */
  readonly draft: ILocalModuleDraft;
  /** Changes what is typed. */
  readonly setDraft: (draft: ILocalModuleDraft) => void;
  /** Why the last submitted draft could not be sent. */
  readonly errors: ILocalModuleDraftErrors;
  /** Whether the change is being sent. */
  readonly isPending: boolean;
  /** Checks the draft and sends it. */
  readonly handleSubmit: (event: FormEvent) => void;
}
