import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { IInvitationsCreateDocument } from "./IInvitationsCreateDocument.ts";

/**
 * An invitation to create from the request document.
 */
export interface ICreateInvitationArgs {
  /** The validated request document. */
  readonly document: IInvitationsCreateDocument;
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: IAccessOperations;
}
