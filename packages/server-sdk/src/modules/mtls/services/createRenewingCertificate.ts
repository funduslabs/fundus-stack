import { err, ok, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import type { IClientCertificate } from "../interfaces/IClientCertificate.ts";
import type { ICreateRenewingCertificateArgs } from "../interfaces/ICreateRenewingCertificateArgs.ts";
import type { IRenewingCertificate } from "../interfaces/IRenewingCertificate.ts";
import { requestClientCertificate } from "./requestClientCertificate.ts";

/**
 * A client certificate whose key never leaves this process: it creates a
 * key, has the authority sign a request for it, and renews it with a new
 * key after `renewAfter` of its lifetime. Until the new one is there, the
 * old one is used, so a renewal costs no request time and a failed
 * renewal (`onRenewalFailure`) is tried again with the next use. Only
 * without a valid certificate does a use wait for the authority. Requests
 * that run at the same time share one renewal.
 *
 * @param args - The common name, how a request is sent and when to renew.
 * @returns The renewing certificate.
 */
export function createRenewingCertificate(args: ICreateRenewingCertificateArgs): IRenewingCertificate {
  const now = args.now ?? Date.now;
  const state: {
    held: { readonly certificate: IClientCertificate; readonly renewAt: number } | undefined;
    renewal: Promise<IResult<IClientCertificate, IError>> | undefined;
    version: number;
  } = { held: undefined, renewal: undefined, version: 0 };
  const request = async (): Promise<IResult<IClientCertificate, IError>> => {
    const result = await requestClientCertificate(args, state.version + 1).catch(
      (cause: unknown): IResult<never, IError> =>
        err({ code: "bad_gateway", detail: "The certificate could not be renewed.", cause }),
    );
    if (!result.isOk) return result;
    state.version = result.value.certificate.version;
    state.held = result.value;
    return ok(result.value.certificate);
  };
  const renew = (): Promise<IResult<IClientCertificate, IError>> => {
    const renewal =
      state.renewal ??
      request().finally(() => {
        state.renewal = undefined;
      });
    state.renewal = renewal;
    return renewal;
  };
  return {
    current: async () => {
      const held = state.held;
      const isValid = held !== undefined && now() < held.certificate.expiresAt.getTime();
      if (!isValid) return renew();
      if (now() >= held.renewAt) {
        void renew().then((result) => {
          if (!result.isOk) args.onRenewalFailure?.(result.error);
        });
      }
      return ok(held.certificate);
    },
  };
}
