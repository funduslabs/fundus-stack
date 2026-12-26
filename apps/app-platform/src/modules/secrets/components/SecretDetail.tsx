import { Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretDetail } from "../hooks/useSecretDetail.ts";
import type { ISecretUriProps } from "../interfaces/ISecretUriProps.ts";
import { isNotFound } from "../services/isNotFound.ts";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";
import { MissingSecret } from "./MissingSecret.tsx";
import { SecretOverview } from "./SecretOverview.tsx";
import { SecretShell } from "./SecretShell.tsx";

/**
 * One secret by its reference: loading, missing, failed (e.g. because its
 * source does not answer), or what is known about it.
 *
 * @param props The reference.
 * @returns The page.
 */
export function SecretDetail({ uri }: ISecretUriProps): JSX.Element {
  const query = useSecretDetail(uri);
  function handleRetry(): void {
    void query.refetch();
  }
  if (query.data !== undefined && !query.isError)
    return <SecretOverview detail={query.data} retrievedAt={query.dataUpdatedAt} />;
  if (isNotFound(query.error)) return <MissingSecret />;
  return (
    <SecretShell path={uri.folder} title={uri.name} isBusy={query.isPending}>
      {query.error === null ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <LoadFailedAlert error={query.error} onRetry={handleRetry} />
      )}
    </SecretShell>
  );
}
