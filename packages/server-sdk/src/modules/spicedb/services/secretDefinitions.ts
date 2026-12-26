import { ASSIGNEE_TYPES } from "../constants/ASSIGNEE_TYPES.ts";

/** The bindings: which service resolves which secret. */
const BINDING_DEFINITION = `/** A secret bound to a service of the tenant, which may resolve it. */
definition secrets/binding {
  relation tenant: tenant
  /** The folder of the secret. */
  relation folder: secrets/folder
  /** The service account that uses the secret. */
  relation consumer: service_account

  /** Get the value: only while the account is that of a service, enabled for the tenant. */
  permission resolve = consumer & (tenant->service + tenant->event_publisher) & tenant->member
  /** See the binding. */
  permission view = (consumer + folder->view) & tenant->member
  /** End the binding. */
  permission manage = (consumer + folder->use + folder->manage) & tenant->member
}`;

/** The secrets in the folders: every permission is that of the folder. */
const SECRET_DEFINITION = `/** A secret of the secret store, with the rights on its folder. */
definition secrets/secret {
  relation tenant: tenant
  relation folder: secrets/folder

  permission view = folder->view & tenant->member
  permission reveal = folder->reveal & tenant->member
  permission write = folder->write & tenant->member
  permission use = folder->use & tenant->member
  permission manage = folder->manage & tenant->member
}`;

/**
 * The definitions of the base schema for the platform's secret store:
 * folders, whose rights inherit down the tree, the secrets in them, and the
 * bindings of secrets to services.
 *
 * @returns The definitions in the SpiceDB schema language.
 */
export function secretDefinitions(): string {
  return `/** A folder of the secret store. Rights are given on folders only, and reach everything below. */
definition secrets/folder {
  relation tenant: tenant
  /** Everybody who is a person: only people see values. */
  relation person: user:*
  relation parent: secrets/folder
  /** Whoever was given the right \`list\` here. */
  relation lister: ${ASSIGNEE_TYPES}
  /** Whoever was given the right \`reveal\` here. */
  relation revealer: user | team#member | team#all_members
  /** Whoever was given the right \`write\` here. */
  relation writer: ${ASSIGNEE_TYPES}
  /** Whoever was given the right \`manage\` here. */
  relation manager: ${ASSIGNEE_TYPES}
  /** Whoever was given the right \`use\` here. */
  relation consumer: ${ASSIGNEE_TYPES}

  /** Change the rights, the folders below and the folder itself. */
  permission manage = (manager + parent->manage + tenant->platform_manage_secrets) & tenant->member
  /** Create, replace and delete secrets. */
  permission write = (writer + parent->write + tenant->platform_manage_secrets) & tenant->member
  /** Bind the secrets to a service that uses them. */
  permission use = (consumer + parent->use + tenant->platform_manage_secrets) & tenant->member
  /** See the values. \`platform.manage_secrets\` does not include it: it has to be given. */
  permission reveal = (revealer + parent->reveal) & person & tenant->member
  /** See names and metadata: the right \`list\`, which every other right includes. */
  permission view = (lister + writer + manager + consumer + (revealer & person) + parent->view + tenant->platform_manage_secrets) & tenant->member
}

${SECRET_DEFINITION}

${BINDING_DEFINITION}`;
}
