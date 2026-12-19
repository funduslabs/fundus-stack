/** Linkage of a relationship (`{ type, id, meta? }`) as `GET …/relationships/<name>` returns it. */
export interface ILinkage {
  /** The resource type of the linked resource. */
  readonly type: string;
  /** The id of the linked resource. */
  readonly id: string;
  /** Facts of the link: whether it covers subteams, and when it was made. */
  readonly meta?: { readonly shouldIncludeSubteams?: boolean; readonly assignedAt?: string };
}
