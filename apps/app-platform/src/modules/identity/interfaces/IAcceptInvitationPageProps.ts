import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";
import type { ISignInApi } from "./ISignInApi.ts";

/** Props of `AcceptInvitationPage`. */
export interface IAcceptInvitationPageProps {
  /** The language of the page. */
  readonly i18n: Pick<IHostI18n, "language">;
  /** The platform's sign-in API. */
  readonly api: ISignInApi;
  /** Seconds of the last `Retry-After`. */
  readonly retryAfter: () => number | undefined;
  /** The token of the invitation link's fragment; `undefined` without one. */
  readonly token: string | undefined;
  /** Leaves for the console once the session exists. */
  readonly onComplete: () => void;
}
