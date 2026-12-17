import { FundusError } from "@fundusstack/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { User } from "@fundusstack/platform-sdk";
import {
  Alert,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  DescriptionList,
  EmptyState,
  Page,
  PageHeader,
  PageSection,
  Skeleton,
  toast,
} from "@fundusstack/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { UserX } from "lucide-react";
import { errorText } from "../../services/errorText.ts";
import { isHidden } from "../../services/isHidden.ts";
import { readDocument } from "../../services/readDocument.ts";
import { writeDocument } from "../../services/writeDocument.ts";
import { useScopedQueryKey } from "../../hooks/useScopedQueryKey.ts";
import { ConfirmButton } from "../../components/ConfirmButton.tsx";
import { useHost } from "../../hooks/useHost.ts";
import { formatDateTime } from "../../services/formatDateTime.ts";
import { MfaStatus } from "./UsersPage.tsx";
import { UserCredentials } from "./UserCredentials.tsx";
import { userStatusTone } from "./userStatusTone.ts";

/** Attributes of a user as the API answers them. */
type UserAttributes = Omit<User, "id">;

const USERS = "/api/platform/v1/organization/users";

/** The form of a user id; anything else is not requested, so a path cannot name another resource. */
const USER_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

/** One user by id with its `ETag`; an id of another form or an answer for another id is not found. */
async function readUser(fetch: PlatformFetch, userId: string, signal: AbortSignal) {
  if (!USER_ID.test(userId)) throw new FundusError("not_found", "No such user.");
  const user = await readDocument<UserAttributes>(fetch, `${USERS}/${userId}`, signal);
  if (user.data.id !== userId) throw new FundusError("not_found", "No such user.");
  return user;
}

/**
 * One user of the organisation (`platform.view_directory`): the profile,
 * and with `platform.manage_users` deactivating, reactivating and deleting
 * (GDPR erasure). Below it the user's authenticator apps, sessions and
 * tokens, as far as the platform shows them to the viewer. Writes send the
 * `ETag` of the answer shown, so a change made meanwhile is not overwritten.
 */
export function UserPage() {
  const { i18n, fetch, session } = useHost();
  const { userId = "" } = useParams({ strict: false });
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const key = useScopedQueryKey();
  const canManage = session.permissions.includes("platform.manage_users");
  const user = useQuery({
    queryKey: key("users", userId, "document"),
    queryFn: ({ signal }) => readUser(fetch, userId, signal),
    retry: (failures, error) => !isHidden(error) && failures < 2,
  });
  const name = user.data?.data.attributes.displayName ?? userId;
  const refresh = () => queryClient.invalidateQueries({ queryKey: key("users") });
  const setStatus = useMutation({
    // The ETag of the user the admin saw when deciding.
    mutationFn: ({ status, etag }: { status: "active" | "deactivated"; etag: string | undefined }) =>
      writeDocument(fetch, {
        method: "PATCH",
        path: `${USERS}/${userId}`,
        body: { data: { type: "users", id: userId, attributes: { status } } },
        etag,
      }),
    onSuccess: (_, { status }) =>
      toast(i18n.t(status === "active" ? "user.reactivated" : "user.deactivated", { name }), {
        variant: "success",
      }),
    onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    onSettled: refresh,
  });
  const remove = useMutation({
    mutationFn: (etag: string | undefined) =>
      writeDocument(fetch, { method: "DELETE", path: `${USERS}/${userId}`, etag }),
    onSuccess: async () => {
      toast(i18n.t("user.deleted", { name }), { variant: "success" });
      queryClient.removeQueries({ queryKey: key("users", userId) });
      await navigate({ to: "/organization/users" });
      await queryClient.invalidateQueries({ queryKey: key("users") });
    },
    onError: async (error) => {
      toast(errorText(i18n, error), { variant: "error" });
      await refresh();
    },
  });

  const breadcrumb = (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to="/organization/users">{i18n.t("users.title")}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{name}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );

  if (user.isError) {
    return (
      <Page>
        <h1 className="sr-only">{i18n.t("user.notFoundTitle")}</h1>
        {isHidden(user.error) ? (
          <EmptyState
            icon={<UserX />}
            title={i18n.t("user.notFoundTitle")}
            description={i18n.t("user.notFound")}
            actions={
              <Button asChild>
                <Link to="/organization/users">{i18n.t("user.backToUsers")}</Link>
              </Button>
            }
          />
        ) : (
          <Alert tone="danger">{errorText(i18n, user.error)}</Alert>
        )}
      </Page>
    );
  }
  if (user.isPending) {
    return (
      <Page>
        {breadcrumb}
        <Skeleton className="mt-4 h-8 w-64" />
        <Skeleton className="mt-6 h-40 w-full" />
      </Page>
    );
  }

  const attributes = user.data.data.attributes;
  const active = attributes.status !== "deactivated";
  const managed = attributes.managedBy !== null && attributes.managedBy !== undefined;
  const self = userId === session.principal.id;
  const busy = setStatus.isPending || remove.isPending;
  const actions =
    canManage && !managed ? (
      <div className="flex gap-2">
        {active ? (
          <ConfirmButton
            disabled={busy || self}
            title={i18n.t("user.deactivateTitle", { name })}
            description={i18n.t("user.deactivateDescription")}
            confirm={i18n.t("user.deactivate")}
            onConfirm={() => setStatus.mutate({ status: "deactivated", etag: user.data.etag })}
          >
            {i18n.t("user.deactivate")}
          </ConfirmButton>
        ) : (
          <Button
            disabled={busy}
            onClick={() => setStatus.mutate({ status: "active", etag: user.data.etag })}
          >
            {i18n.t("user.reactivate")}
          </Button>
        )}
        <ConfirmButton
          variant="danger"
          tone="danger"
          disabled={busy || self}
          title={i18n.t("user.deleteTitle", { name })}
          description={i18n.t("user.deleteDescription")}
          confirm={i18n.t("user.delete")}
          onConfirm={() => remove.mutate(user.data.etag)}
        >
          {i18n.t("user.delete")}
        </ConfirmButton>
      </div>
    ) : undefined;

  return (
    <Page>
      <PageHeader
        breadcrumb={breadcrumb}
        back={{
          label: i18n.t("users.title"),
          link: <Link to="/organization/users" />,
        }}
        title={name}
        description={attributes.email}
        actions={actions}
      />
      {managed && (
        <Alert tone="info" className="mb-6">
          {i18n.t("user.managed", { connector: attributes.managedBy })}
        </Alert>
      )}
      <PageSection title={i18n.t("user.profile")}>
        <DescriptionList
          items={[
            {
              key: "status",
              term: i18n.t("users.status"),
              details: (
                <Badge tone={userStatusTone(attributes.status)} hasDot>
                  {i18n.t(`users.statuses.${attributes.status ?? "active"}`)}
                </Badge>
              ),
            },
            { key: "email", term: i18n.t("invitations.email"), details: attributes.email },
            {
              key: "locale",
              term: i18n.t("user.locale"),
              details: attributes.locale === undefined ? "–" : i18n.t(`languages.${attributes.locale}`),
            },
            {
              key: "mfa",
              term: i18n.t("users.mfa"),
              details: <MfaStatus enabled={attributes.mfaEnabled === true} />,
            },
            {
              key: "lastSignIn",
              term: i18n.t("users.lastSignIn"),
              details: formatDateTime(i18n.language, attributes.lastSignInAt),
            },
            {
              key: "createdAt",
              term: i18n.t("user.createdAt"),
              details: formatDateTime(i18n.language, attributes.createdAt),
            },
            {
              key: "id",
              term: i18n.t("user.id"),
              details: <code className="font-mono text-sm">{userId}</code>,
            },
          ]}
        />
      </PageSection>
      {/* `user#view_credentials` is the user and admins; for anyone else the API answers 403. */}
      {(canManage || self) && (
        <UserCredentials userId={userId} name={name} canManage={canManage} self={self} />
      )}
    </Page>
  );
}
