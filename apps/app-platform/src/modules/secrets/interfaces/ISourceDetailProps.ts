import type { ISourceDetail } from "./ISourceDetail.ts";

/** Props of the parts of a secret source's page. */
export interface ISourceDetailProps {
  /** The source. */
  readonly detail: ISourceDetail;
}
