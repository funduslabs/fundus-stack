import type { IObjectReference } from "./IObjectReference.ts";

/**
 * The subject of a relationship or check: an object, optionally narrowed to
 * a relation of it (`team:tem_123#member`).
 */
export interface ISubjectReference extends IObjectReference {
  /** Relation of the subject object, for subject sets such as `team#member`. */
  readonly relation?: string;
}
