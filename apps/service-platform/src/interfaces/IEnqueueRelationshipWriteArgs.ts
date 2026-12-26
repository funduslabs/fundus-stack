import type { IObjectReference, IRelationshipWrite } from "@fundusstack/server-sdk/spicedb";

/**
 * Input of `enqueueRelationshipWrite`: the updates, and the platform's
 * resource whose row stores the ZedToken of the write.
 */
export interface IEnqueueRelationshipWriteArgs extends IRelationshipWrite {
  /** The user, team, service account or role the write belongs to; none for other writes. */
  readonly resource?: IObjectReference;
}
