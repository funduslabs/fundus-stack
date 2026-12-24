import type { IGrantAssertionSubject } from "./IGrantAssertionSubject.ts";

/**
 * A JWT the service for demos asks for in the name of an invented person.
 */
export interface ISignFillerTokenArgs extends IGrantAssertionSubject {
  /** The slug of the service for demos, authenticated. */
  readonly service: string;
  /** The slug of the receiver. */
  readonly audience: string;
}
