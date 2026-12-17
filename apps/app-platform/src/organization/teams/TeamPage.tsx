import { useTeams } from "@fundusstack/platform-sdk/react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Page,
  PageHeader,
  PageSection,
  Spinner,
} from "@fundusstack/ui";
import { Link as RouterLink, useNavigate, useParams } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useHost } from "../../hooks/useHost.ts";
import { AccessSection } from "../access/AccessSection.tsx";
import { deleteTeam } from "../api/organizationWrites.ts";
import { useOrganizationResource } from "../../hooks/useOrganizationResource.ts";
import { CHANGES } from "../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../hooks/useOrganizationWrite.ts";
import { useWriteErrorToast } from "../../hooks/useWriteErrorToast.ts";
import { usePrincipalNames } from "../../hooks/usePrincipalNames.ts";
import { ReadFailure } from "../../components/ReadFailure.tsx";
import { PLATFORM_PERMISSIONS } from "../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../hooks/useCan.ts";
import { TeamFormDialog } from "./TeamFormDialog.tsx";
import { TeamMembersSection } from "./TeamMembersSection.tsx";
import { TeamList } from "./TeamTree.tsx";

/** The attributes of a team the page shows. */
interface TeamAttributes {
  readonly name?: string;
  readonly description?: string;
  readonly managedBy?: string | null;
}

/**
 * A team: its name and description, its subteams, its direct members and
 * the roles and permissions given to it. Holders of
 * `platform.manage_teams` rename and delete it and change its members and
 * subteams; holders of `platform.view_access` see its access and of
 * `platform.manage_access` change it.
 */
export function TeamPage() {
  const { i18n } = useHost();
  const can = useCan();
  const navigate = useNavigate();
  const { teamId = "" } = useParams({ strict: false });
  const team = useOrganizationResource<TeamAttributes>(`/teams/${encodeURIComponent(teamId)}`);
  const parentLinkage = team.data?.resource.relationships?.["parent"]?.data;
  const parentId = parentLinkage != null && "id" in parentLinkage ? parentLinkage.id : undefined;
  const parentNames = usePrincipalNames(parentId === undefined ? [] : [{ type: "teams", id: parentId }]);
  const [editing, setEditing] = useState(false);
  const [creatingSubteam, setCreatingSubteam] = useState(false);
  const onError = useWriteErrorToast();
  const remove = useOrganizationWrite({
    changes: CHANGES.teams,
    write: deleteTeam,
    success: () => i18n.t("orgAccess.teams.deleted", { name: team.data?.resource.attributes.name ?? teamId }),
    done: () => void navigate({ to: "/organization/teams" }),
  });
  if (team.isPending) return <Spinner label={i18n.t("orgAccess.loading")} />;
  if (team.data === undefined) return <ReadFailure error={team.error} />;
  const { resource, etag } = team.data;
  const name = resource.attributes.name ?? resource.id;
  const description = resource.attributes.description ?? "";
  const manageTeams = can(PLATFORM_PERMISSIONS.manageTeams);
  return (
    <Page>
      <PageHeader
        back={{
          label:
            parentId === undefined
              ? i18n.t("orgAccess.teams.title")
              : (parentNames.get(parentId) ?? parentId),
          link: (
            <RouterLink
              to={
                parentId === undefined
                  ? "/organization/teams"
                  : `/organization/teams/${encodeURIComponent(parentId)}`
              }
            />
          ),
        }}
        breadcrumb={
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <RouterLink to="/organization/teams">{i18n.t("orgAccess.teams.title")}</RouterLink>
                </BreadcrumbLink>
              </BreadcrumbItem>
              {parentId !== undefined && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <RouterLink to={`/organization/teams/${encodeURIComponent(parentId)}`}>
                        {parentNames.get(parentId) ?? parentId}
                      </RouterLink>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                </>
              )}
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        }
        title={name}
        description={description}
        actions={
          manageTeams && (
            <>
              <Button onClick={() => setEditing(true)}>
                <Pencil /> {i18n.t("orgAccess.teams.edit")}
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="danger">
                    <Trash2 /> {i18n.t("orgAccess.teams.delete")}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{i18n.t("orgAccess.teams.deleteTitle", { name })}</AlertDialogTitle>
                    <AlertDialogDescription>
                      {i18n.t("orgAccess.teams.deleteDescription")}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{i18n.t("orgAccess.cancel")}</AlertDialogCancel>
                    <AlertDialogAction
                      variant="danger"
                      onClick={() => remove.mutate({ id: resource.id, etag }, { onError })}
                    >
                      {i18n.t("orgAccess.delete")}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )
        }
      >
        {resource.attributes.managedBy != null && (
          <Badge tone="info">{i18n.t("orgAccess.teams.managed")}</Badge>
        )}
      </PageHeader>
      <PageSection
        title={i18n.t("orgAccess.teams.subteams")}
        description={i18n.t("orgAccess.teams.subteamsDescription")}
        actions={
          manageTeams && (
            <Button onClick={() => setCreatingSubteam(true)}>
              <Plus /> {i18n.t("orgAccess.teams.createSubteam")}
            </Button>
          )
        }
      >
        <Subteams teamId={resource.id} name={name} />
      </PageSection>
      <TeamMembersSection team={{ id: resource.id, name }} manage={manageTeams} />
      {can(PLATFORM_PERMISSIONS.viewAccess) && (
        <AccessSection subject={{ type: "teams", id: resource.id }} subjectName={name} />
      )}
      <TeamFormDialog
        mode="edit"
        team={{ id: resource.id, name, description }}
        etag={etag}
        open={editing}
        onOpenChange={setEditing}
      />
      <TeamFormDialog
        mode="create"
        parent={{ id: resource.id, name }}
        open={creatingSubteam}
        onOpenChange={setCreatingSubteam}
      />
    </Page>
  );
}

/** The direct subteams of a team, each with its own subteams on demand. */
function Subteams({ teamId, name }: { readonly teamId: string; readonly name: string }) {
  const { i18n } = useHost();
  const subteams = useTeams({ filter: { parent: [teamId] }, sort: "name" });
  if (subteams.isPending) return <Spinner label={i18n.t("orgAccess.loading")} />;
  const items = subteams.data?.pages.flatMap((page) => page.items) ?? [];
  if (items.length === 0)
    return <p className="text-base text-fg-muted">{i18n.t("orgAccess.teams.noSubteams")}</p>;
  return (
    <TeamList
      teams={items}
      label={i18n.t("orgAccess.teams.subteamsOf", { name })}
      expandable
      hasMore={subteams.hasNextPage}
      loadingMore={subteams.isFetchingNextPage}
      onLoadMore={() => void subteams.fetchNextPage()}
    />
  );
}
