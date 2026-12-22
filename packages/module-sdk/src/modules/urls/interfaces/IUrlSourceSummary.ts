import type { IUrlSource } from "./IUrlSource.ts";

/** What a form may know about the source of a URL. */
export type IUrlSourceSummary = Pick<IUrlSource, "title" | "isClientCertificateRequired">;
