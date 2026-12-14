import type { ReactNode } from "react";
import type { IToast } from "../interfaces/IToast.ts";
import type { IToastOptions } from "../interfaces/IToastOptions.ts";
import { toastStore } from "./toastStore.ts";

function show(variant: IToast["variant"]) {
  return (title: ReactNode, options: IToastOptions = {}): string => {
    const id = options.id ?? crypto.randomUUID();
    toastStore.put({ ...options, id, title, variant, isOpen: true });
    return id;
  };
}

const showSuccess = show("success");
const showError = show("error");
const showLoading = show("loading");

/**
 * Shows a loading toast that turns into a success or error toast when
 * `promise` settles. Returns `promise`, so a rejection still reaches the caller.
 */
function follow<TValue>(
  promise: Promise<TValue>,
  titles: { readonly loading: ReactNode; readonly success: ReactNode; readonly error: ReactNode },
): Promise<TValue> {
  const id = showLoading(titles.loading, { duration: Number.POSITIVE_INFINITY });
  void promise.then(
    () => showSuccess(titles.success, { id }),
    () => showError(titles.error, { id }),
  );
  return promise;
}

/**
 * Shows a toast and returns its id: `toast(title, options)`, or one of its
 * variants. The `Toaster` of the page renders it.
 */
export const toast: ((title: ReactNode, options?: IToastOptions) => string) & {
  success: (title: ReactNode, options?: IToastOptions) => string;
  error: (title: ReactNode, options?: IToastOptions) => string;
  warning: (title: ReactNode, options?: IToastOptions) => string;
  info: (title: ReactNode, options?: IToastOptions) => string;
  loading: (title: ReactNode, options?: IToastOptions) => string;
  promise: typeof follow;
  dismiss: (id?: string) => void;
} = Object.assign(show("default"), {
  success: showSuccess,
  error: showError,
  warning: show("warning"),
  info: show("info"),
  loading: showLoading,
  promise: follow,
  dismiss: (id?: string): void => toastStore.close(id),
});
