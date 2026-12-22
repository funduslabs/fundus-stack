import type { IUrlSourceContent } from "../../../interfaces/IUrlSourceContent.ts";

/** A URL source whose addresses have loaded. */
export interface IUrlSource {
  /** Identifies the source on this page. */
  readonly id: string;
  /** The name of the source, in the language of the user. */
  readonly title: string;
  /** Whether its addresses accept only callers with a client certificate. */
  readonly isClientCertificateRequired: boolean;
  /** Its addresses. */
  readonly addresses: IUrlSourceContent["addresses"];
  /** The URLs at or below which every URL belongs to the source. */
  readonly baseUrls: readonly string[];
}
