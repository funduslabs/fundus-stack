import type { IError, IResult } from "@fundusstack/platform-sdk/core";

/** The arguments of `createRenewingCertificate`. */
export interface ICreateRenewingCertificateArgs {
  /** The common name the requests name. */
  readonly commonName: string;
  /** Sends a certificate request to the authority and resolves with the certificate as PEM. */
  readonly requestCertificate: (request: string) => Promise<IResult<string, IError>>;
  /** The share of its lifetime after which a certificate is renewed; `2/3` when absent. */
  readonly renewAfter?: number;
  /** Called when a renewal fails while the current certificate is still valid. */
  readonly onRenewalFailure?: (error: IError) => void;
  /** The current time in milliseconds; `Date.now` when absent. */
  readonly now?: () => number;
}
