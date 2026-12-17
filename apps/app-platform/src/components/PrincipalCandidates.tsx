import { useServiceAccounts, useTeams, useUsers } from "@fundusstack/platform-sdk/react";
import type { JSX } from "react";
import type { IPrincipalCandidatesProps } from "../interfaces/IPrincipalCandidatesProps.ts";
import { PrincipalCandidateList } from "./PrincipalCandidateList.tsx";

/**
 * The candidates of one kind, read only while that kind is shown.
 *
 * @param props The kind, the search and the choice.
 * @returns The list of the kind.
 */
export function PrincipalCandidates({ type, ...props }: IPrincipalCandidatesProps): JSX.Element {
  if (type === "users") return <UserCandidates {...props} />;
  if (type === "teams") return <TeamCandidates {...props} />;
  return <ServiceAccountCandidates {...props} />;
}

/**
 * Active users by display name, with their email address.
 *
 * @param props The search and the choice.
 * @returns The list.
 */
function UserCandidates({ search, ...props }: Omit<IPrincipalCandidatesProps, "type">): JSX.Element {
  const users = useUsers({ filter: { status: ["active"], ...search }, sort: "displayName" });
  return (
    <PrincipalCandidateList
      query={users}
      getCandidate={(user) => ({
        type: "users",
        id: user.id,
        name: user.displayName ?? user.email ?? user.id,
        detail: user.email ?? "",
      })}
      {...props}
    />
  );
}

/**
 * Teams by name.
 *
 * @param props The search and the choice.
 * @returns The list.
 */
function TeamCandidates({ search, ...props }: Omit<IPrincipalCandidatesProps, "type">): JSX.Element {
  const teams = useTeams({ filter: search, sort: "name" });
  return (
    <PrincipalCandidateList
      query={teams}
      getCandidate={(team) => ({
        type: "teams",
        id: team.id,
        name: team.name ?? team.id,
        detail: team.description ?? "",
      })}
      {...props}
    />
  );
}

/**
 * Active service accounts by name.
 *
 * @param props The search and the choice.
 * @returns The list.
 */
function ServiceAccountCandidates({
  search,
  ...props
}: Omit<IPrincipalCandidatesProps, "type">): JSX.Element {
  const accounts = useServiceAccounts({ filter: { status: ["active"], ...search }, sort: "name" });
  return (
    <PrincipalCandidateList
      query={accounts}
      getCandidate={(account) => ({
        type: "service-accounts",
        id: account.id,
        name: account.name ?? account.id,
        detail: account.description ?? "",
      })}
      {...props}
    />
  );
}
