import type { IServiceAccountDraft } from "./IServiceAccountDraft.ts";

/** A submission of the form that creates a service account. */
export interface INewServiceAccountRequest {
  /** The form as submitted. */
  readonly draft: IServiceAccountDraft;
  /** One key per submission: retrying the same form after a lost answer creates one account. */
  readonly idempotencyKey: string;
}
