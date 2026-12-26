import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import type { IClientCertificate } from "./IClientCertificate.ts";

/** A client certificate that renews itself before it ends. */
export interface IRenewingCertificate {
  /** The current certificate: at once while it is valid, after the first or an overdue request otherwise. */
  readonly current: () => Promise<IResult<IClientCertificate, IError>>;
}
