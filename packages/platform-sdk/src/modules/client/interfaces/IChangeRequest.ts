import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";

/** A change of one resource as a resource method takes it: its id, the change and the request settings. */
export interface IChangeRequest<TChange> {
  /** The id of the resource. */
  readonly id: string;
  /** The change, such as the attributes to write and the `etag` as last read. */
  readonly input: TChange;
  /** The abort signal and further settings of the request, if any. */
  readonly options: IRequestSettings | undefined;
}
