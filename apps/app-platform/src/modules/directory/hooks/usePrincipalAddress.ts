import { type IPrincipalReference, principalKey } from "@fundusstack/module-sdk/components";
import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import type { IPrincipalAddress } from "../interfaces/IPrincipalAddress.ts";
import { openPrincipalOf } from "../services/openPrincipalOf.ts";

/**
 * Keeps what is open in the drawer in the address (`?open=users:<id>`), so a reload and a shared link open it
 * again. Opening the drawer is a step in the history, so going back closes it; choosing another row is not. What was
 * chosen in the drawer itself also names where it was chosen (`&from=teams:<id>`), for the way back.
 *
 * @returns The user, team or service account of the address and what changes it.
 */
export function usePrincipalAddress(): IPrincipalAddress {
  const search: Readonly<Record<string, unknown>> = useSearch({ strict: false });
  const navigate = useNavigate();
  const { history } = useRouter();
  const [hasStepped, setHasStepped] = useState(false);
  const principal = openPrincipalOf(search["open"]);
  const origin = openPrincipalOf(search["from"]);
  function show(keys: { readonly open?: string; readonly from?: string }, shouldReplace: boolean): void {
    void navigate({
      to: ".",
      search: ({ open: _open, from: _from, ...rest }: Record<string, unknown>) => ({ ...rest, ...keys }),
      replace: shouldReplace,
      resetScroll: false,
    });
  }
  function openNext(next: IPrincipalReference): void {
    setHasStepped(true);
    show({ open: principalKey(next), ...(principal && { from: principalKey(principal) }) }, false);
  }
  function returnTo(previous: IPrincipalReference): void {
    // After a reload or from a shared link, the step before may be another page.
    if (hasStepped) history.back();
    else show({ open: principalKey(previous) }, true);
  }
  return {
    principal,
    open: (next) => show({ open: principalKey(next) }, principal !== undefined),
    openNext,
    goBack: origin && principal && (() => returnTo(origin)),
    close: () => show({}, true),
  };
}
