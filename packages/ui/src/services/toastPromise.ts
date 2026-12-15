import type { IToastPromiseTitles } from "../interfaces/IToastPromiseTitles.ts";
import { toast } from "./toast.ts";

/**
 * Shows a loading toast that turns into a success or error toast when
 * `promise` settles.
 *
 * @param promise The work the toast follows.
 * @param titles The titles while it is pending, once it fulfils and once it rejects.
 * @returns `promise`, so a rejection still reaches the caller.
 */
export function toastPromise<TValue>(promise: Promise<TValue>, titles: IToastPromiseTitles): Promise<TValue> {
  const id = toast(titles.loading, { variant: "loading", duration: Number.POSITIVE_INFINITY });
  void promise.then(
    () => toast(titles.success, { id, variant: "success" }),
    () => toast(titles.error, { id, variant: "error" }),
  );
  return promise;
}
