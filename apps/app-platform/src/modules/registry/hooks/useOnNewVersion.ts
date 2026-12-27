import { useState } from "react";

/**
 * Runs `onNewVersion` while rendering once what a form edits was read with
 * another `etag`, so the form can start again from it.
 *
 * @param etag The `etag` as read now.
 * @param onNewVersion Sets state of the calling component only.
 */
export function useOnNewVersion(etag: string | undefined, onNewVersion: () => void): void {
  const [seen, setSeen] = useState(etag);
  if (seen === etag) return;
  setSeen(etag);
  onNewVersion();
}
