import type { ObjectReference } from "./ObjectReference.ts";

/**
 * The subject of a relationship or check: an object, optionally narrowed to
 * a relation of it (`team:tem_123#member`).
 */
export interface SubjectReference extends ObjectReference {
  /** Relation of the subject object, for subject sets such as `team#member`. */
  readonly relation?: string;
}
