/** The events that end a principal, with the kind of it and the field of the data that names it. */
export const DELETED_PRINCIPAL_EVENTS = {
  "platform.user.deleted": { subjectType: "user", field: "userId" },
  "platform.team.deleted": { subjectType: "team", field: "teamId" },
  "platform.service_account.deleted": { subjectType: "service_account", field: "serviceAccountId" },
} as const;
