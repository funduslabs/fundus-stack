import type { ILinkage } from "../../../interfaces/ILinkage.ts";

/** Props of `InvitationTags`. */
export interface IInvitationTagsProps {
  /** What the invitation links to. */
  readonly linkage: readonly ILinkage[] | undefined;
  /** The roles or teams read so far, to name them. */
  readonly items: readonly { readonly id: string; readonly name?: string | undefined }[];
  /** Whether the names are still being read. */
  readonly isLoading: boolean;
}
