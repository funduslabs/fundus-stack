import type { ILinkage } from "../../../interfaces/ILinkage.ts";
import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import type { IInvitationAttributes } from "./IInvitationAttributes.ts";

/** An invitation (`invitations`) with what the person gets when they accept. */
export interface IInvitation extends IResourceObject<IInvitationAttributes> {
  /** Its links to other resources. */
  readonly relationships?: {
    /** The roles the person gets. */
    readonly roles?: { readonly data?: readonly ILinkage[] };
    /** The teams the person joins. */
    readonly teams?: { readonly data?: readonly ILinkage[] };
  };
}
