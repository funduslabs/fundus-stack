import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";
import type { ISignInApi } from "./ISignInApi.ts";
import type { ISignInDocument } from "./ISignInDocument.ts";

/** Props of `SignInPage`. */
export interface ISignInPageProps {
  /** The language of the page. */
  readonly i18n: Pick<IHostI18n, "language">;
  /** The platform's sign-in API. */
  readonly api: ISignInApi;
  /** Seconds of the last `Retry-After`. */
  readonly retryAfter: () => number | undefined;
  /** Sign in even with a session (`prompt=login`). */
  readonly forceSignIn?: boolean;
  /** A sign-in that already exists, e.g. from an accepted invitation. */
  readonly initial?: ISignInDocument;
  /** Leaves for the return target once the session exists. */
  readonly onComplete: () => void;
}
