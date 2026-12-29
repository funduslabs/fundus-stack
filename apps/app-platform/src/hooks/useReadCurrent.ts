import { useMutation } from "@tanstack/react-query";
import { useWriteErrorToast } from "./useWriteErrorToast.ts";

/**
 * Reads the resource of a row before an action of its menu: lists carry no
 * `ETag`, and a change is sent against the version just read. Only the
 * latest click goes on; a failed read shows in a toast.
 *
 * @param read Reads the resource of a row.
 * @returns The function that reads it and passes it on.
 */
export function useReadCurrent<TRow, TCurrent>(
  read: (row: TRow) => Promise<TCurrent>,
): (row: TRow, onRead: (current: TCurrent) => void) => void {
  const { mutate } = useMutation({ mutationFn: read });
  const onError = useWriteErrorToast();
  return (row, onRead) => mutate(row, { onSuccess: onRead, onError });
}
