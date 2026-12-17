import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IReadCollection } from "../../../interfaces/IReadCollection.ts";
import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import type { IInvitationAttributes } from "./IInvitationAttributes.ts";

/** Props of `InvitationsContent`. */
export interface IInvitationsContentProps {
  /** The query of the pending invitations. */
  readonly invitations: UseInfiniteQueryResult<InfiniteData<IReadCollection<IInvitationAttributes>, string>>;
  /** The invitations of every page read so far. */
  readonly rows: readonly IResourceObject<IInvitationAttributes>[];
}
