import type { TeamMember } from "@fundusstack/platform-sdk";
import { useTeamMembers } from "@fundusstack/platform-sdk/react";
import {
  Alert,
  Badge,
  Button,
  DataTable,
  type IDataTableColumn,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  IconButton,
  PageSection,
} from "@fundusstack/ui";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { useHost } from "../../hooks/useHost.ts";
import type { IHostI18n } from "../../interfaces/IHostI18n.ts";
import { PrincipalLink } from "../access/PrincipalLink.tsx";
import { PrincipalPicker, principalKey } from "../access/PrincipalPicker.tsx";
import { addTeamMembers, removeTeamMembers } from "../api/organizationWrites.ts";
import { CHANGES } from "../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../hooks/useOrganizationWrite.ts";
import { useWriteErrorToast } from "../../hooks/useWriteErrorToast.ts";
import type { IPrincipalReference } from "../../interfaces/IPrincipalReference.ts";
import { usePrincipalNames } from "../../hooks/usePrincipalNames.ts";
import { describeWriteError } from "../../services/describeWriteError.ts";
import { InlineReadError } from "../../components/InlineReadError.tsx";
import { useDialogReturnFocus } from "../../hooks/useDialogReturnFocus.ts";

interface TeamMembersSectionProps {
  readonly team: { readonly id: string; readonly name: string };
  /** Whether the user may change members (`platform.manage_teams`); the API decides. */
  readonly manage: boolean;
}

/** The kinds of principals that can be members of a team. */
const MEMBER_TYPES: readonly IPrincipalReference["type"][] = ["users", "service-accounts"];

/**
 * The direct members of a team (users and service accounts), with the
 * actions to add and remove them. Members of subteams are not listed;
 * assignments with `includeSubteams` reach them.
 */
export function TeamMembersSection({ team, manage }: TeamMembersSectionProps) {
  const { i18n } = useHost();
  const [adding, setAdding] = useState(false);
  const returnFocus = useDialogReturnFocus();
  const onError = useWriteErrorToast();
  const members = useTeamMembers(team.id);
  const rows = members.data?.pages.flatMap((page) => page.items) ?? [];
  const names = usePrincipalNames(rows);
  const nameOf = (member: IPrincipalReference) => names.get(member.id) ?? member.id;
  const remove = useOrganizationWrite({
    changes: CHANGES.members,
    write: removeTeamMembers,
    success: ({ members: removed }) =>
      i18n.t("orgAccess.members.removed", { name: removed[0] === undefined ? "" : nameOf(removed[0]) }),
  });
  const columns = memberColumns({
    i18n,
    nameOf,
    removing: remove.isPending,
    ...(manage
      ? {
          onRemove: (member: TeamMember) =>
            remove.mutate({ teamId: team.id, members: [member] }, { onError }),
        }
      : {}),
  });
  return (
    <PageSection
      title={i18n.t("orgAccess.members.title")}
      description={i18n.t("orgAccess.members.description")}
      actions={
        manage && (
          <Button onClick={() => setAdding(true)}>
            <Plus /> {i18n.t("orgAccess.members.add")}
          </Button>
        )
      }
    >
      {members.isError ? (
        <InlineReadError error={members.error} onRetry={() => void members.refetch()} />
      ) : (
        <DataTable
          caption={i18n.t("orgAccess.members.title")}
          columns={columns}
          rows={rows}
          getRowId={principalKey}
          isLoading={members.isPending}
          emptyState={i18n.t("orgAccess.members.empty")}
        />
      )}
      {members.hasNextPage && (
        <Button
          variant="ghost"
          isLoading={members.isFetchingNextPage}
          onClick={() => void members.fetchNextPage()}
        >
          {i18n.t("orgAccess.loadMore")}
        </Button>
      )}
      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent {...returnFocus} size="lg" closeLabel={i18n.t("orgAccess.close")}>
          <DialogHeader>
            <DialogTitle>{i18n.t("orgAccess.members.addTitle", { name: team.name })}</DialogTitle>
            <DialogDescription>{i18n.t("orgAccess.members.addDescription")}</DialogDescription>
          </DialogHeader>
          {adding && <AddMembersForm team={team} members={rows} onDone={() => setAdding(false)} />}
        </DialogContent>
      </Dialog>
    </PageSection>
  );
}

/** Chooses users and service accounts and adds them. */
function AddMembersForm({
  team,
  members,
  onDone,
}: {
  readonly team: { readonly id: string; readonly name: string };
  readonly members: readonly TeamMember[];
  readonly onDone: () => void;
}) {
  const { i18n } = useHost();
  const [selected, setSelected] = useState<Map<string, IPrincipalReference>>(new Map());
  const write = useOrganizationWrite({
    changes: CHANGES.members,
    write: addTeamMembers,
    success: ({ members: added }) =>
      i18n.t("orgAccess.members.added", { count: added.length, name: team.name }),
    done: onDone,
  });
  return (
    <form
      className="contents"
      onSubmit={(event) => {
        event.preventDefault();
        write.mutate({ teamId: team.id, members: [...selected.values()] });
      }}
    >
      <DialogBody className="flex flex-col gap-6">
        <PrincipalPicker
          types={MEMBER_TYPES}
          selected={selected}
          onSelectedChange={setSelected}
          excluded={new Set(members.map(principalKey))}
        />
        {write.error !== null && (
          <Alert tone="danger" role="alert" title={i18n.t("orgAccess.notSaved")}>
            {describeWriteError(i18n, write.error)}
          </Alert>
        )}
      </DialogBody>
      <DialogFooter>
        <Button type="button" onClick={onDone}>
          {i18n.t("orgAccess.cancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={write.isPending} disabled={selected.size === 0}>
          {i18n.t("orgAccess.members.addSubmit")}
        </Button>
      </DialogFooter>
    </form>
  );
}

/** What the columns of the members table depend on. */
interface MemberColumnsInput {
  readonly i18n: IHostI18n;
  readonly nameOf: (member: IPrincipalReference) => string;
  readonly removing: boolean;
  /** Removes a member; without it the table has no actions. */
  readonly onRemove?: (member: TeamMember) => void;
}

/** The columns of the members table: name, kind and the remove action. */
function memberColumns({
  i18n,
  nameOf,
  removing,
  onRemove,
}: MemberColumnsInput): IDataTableColumn<TeamMember>[] {
  const columns: IDataTableColumn<TeamMember>[] = [
    {
      id: "name",
      header: i18n.t("orgAccess.name"),
      cell: (member) => <PrincipalLink principal={member} name={nameOf(member)} />,
    },
    {
      id: "type",
      header: i18n.t("orgAccess.assignees.type"),
      cell: (member) => <Badge>{i18n.t(`orgAccess.picker.${member.type}`)}</Badge>,
    },
  ];
  if (onRemove !== undefined) {
    columns.push({
      id: "actions",
      header: <span className="sr-only">{i18n.t("orgAccess.actions")}</span>,
      align: "end",
      cell: (member) => (
        <IconButton
          label={i18n.t("orgAccess.members.remove", { name: nameOf(member) })}
          icon={<X />}
          variant="danger-ghost"
          size="sm"
          disabled={removing}
          onClick={() => onRemove(member)}
        />
      ),
    });
  }
  return columns;
}
