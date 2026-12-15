/**
 * Actions the host turns off on their own, e.g. after a `429` until
 * `Retry-After`: `submit` is the current step's main action.
 */
export type ILoginAction = "submit" | "resend";
