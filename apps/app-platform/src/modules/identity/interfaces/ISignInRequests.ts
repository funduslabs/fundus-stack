import type { ISignInApi } from "./ISignInApi.ts";

/** The requests of the sign-in flow, each made by TanStack Query. */
export type ISignInRequests = Omit<ISignInApi, "acceptInvitation">;
