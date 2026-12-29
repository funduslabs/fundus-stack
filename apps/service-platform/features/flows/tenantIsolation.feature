Feature: Organizations stay apart
  The two-tenant isolation check: a user of one
  organization, on its own host and with its own session, reaches nothing
  of another organization. Resources of the other organization are `404`
  (the same as missing ones), lists leave them out, and its webhooks get
  none of the events; the authorisation API answers nothing about it. Add
  a row for every operation that takes an id.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And "gary" created the team "garyTeam" in "globex"
    And "gary" sends GET "/api/platform/v1/auth/sessions/current" to tenant "globex"
    And I remember the response value "/data/id" as "garySession"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "gina.{scenario}@mail.test" } } }
      """
    And "gary" sends POST "/api/platform/v1/organization/invitations" to tenant "globex"
    And I remember the response value "/data/id" as "garyInvitation"
    And "gary" created the role "garyRole" with the permissions "platform.view_access" in "globex"
    And "gary" gave the role "garyRole" to the team "garyTeam" in "globex"
    And the organization "globex" has the service account "garyBot"
    And the product "notes" is enabled for the organization "globex"
    And "gary" subscribed "{webhookReceiver}/gary" of tenant "globex" to "platform.webhook_subscription.created" as "garyHook"
    And "gary" sends GET "/api/platform/v1/webhook-deliveries" to tenant "globex" until the response value "/data/0/attributes/eventType" is "platform.webhook_subscription.created"
    And I remember the response value "/data/0/id" as "garyDelivery"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-gary", "url": "https://gary.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "gary" sends POST "/api/platform/v1/organization/customer-services" to tenant "globex"
    And I remember the response value "/data/id" as "garyService"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-gary", "name": "Gary", "url": "https://gary.example.com" } } }
      """
    And "gary" sends POST "/api/platform/v1/organization/customer-modules" to tenant "globex"
    And I remember the response value "/data/id" as "garyModule"
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-gary", "url": "http://localhost:5173" } } }
      """
    And "gary" sends POST "/api/platform/v1/auth/local-modules" to tenant "globex"
    And I remember the response value "/data/id" as "garyLocalModule"
    And "gary" added the identity provider "garyIdp" to "globex"

  @operation:listServiceAccountPermissions:404
  Scenario Outline: Reading a resource of another organization is not found
    When "alice" sends GET "<path>" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

    Examples:
      | path                                                                     |
      | /api/platform/v1/organization/users/{gary.id}                            |
      | /api/platform/v1/organization/users/{gary.id}/sessions                   |
      | /api/platform/v1/organization/users/{gary.id}/mfa-factors                        |
      | /api/platform/v1/organization/users/{gary.id}/authorized-applications               |
      | /api/platform/v1/organization/users/{gary.id}/authorized-applications/{garyBot.id}  |
      | /api/platform/v1/organization/service-accounts/{garyBot.id}/service-account-credentials  |
      | /api/platform/v1/organization/service-accounts/{garyBot.id}/service-account-credentials/{garyBot.credentialId} |
      | /api/platform/v1/organization/users/{gary.id}/sessions/{garySession}     |
      | /api/platform/v1/auth/mfa-factors/01900000-0012-7756-8e6b-6e6f776e0000   |
      | /api/platform/v1/organization/teams/{garyTeam.id}                        |
      | /api/platform/v1/organization/teams/{garyTeam.id}/relationships/members  |
      | /api/platform/v1/organization/invitations/{garyInvitation}               |
      | /api/platform/v1/auth/mfa-factors/01900000-0012-7756-8e6b-6e6f776e0000/recovery-codes      |
      | /api/platform/v1/organization/roles/{garyRole.id}                        |
      | /api/platform/v1/organization/roles/{garyRole.id}/relationships/assignees |
      | /api/platform/v1/organization/users/{gary.id}/relationships/roles        |
      | /api/platform/v1/organization/users/{gary.id}/relationships/permissions  |
      | /api/platform/v1/organization/teams/{garyTeam.id}/relationships/roles    |
      | /api/platform/v1/organization/teams/{garyTeam.id}/relationships/permissions |
      | /api/platform/v1/organization/service-accounts/{garyBot.id}              |
      | /api/platform/v1/organization/service-accounts/{garyBot.id}/relationships/roles |
      | /api/platform/v1/organization/service-accounts/{garyBot.id}/relationships/permissions |
      | /api/platform/v1/webhook-subscriptions/{garyHook}                        |
      | /api/platform/v1/webhook-deliveries/{garyDelivery}                       |
      | /api/platform/v1/identity-providers/{garyIdp}                            |
      | /api/platform/v1/organization/customer-services/{garyService}            |
      | /api/platform/v1/organization/customer-modules/{garyModule}              |
      | /api/platform/v1/auth/local-modules/{garyLocalModule}                    |

  @operation:updateInvitation:404 @operation:updateRole:404 @operation:updateServiceAccount:404 @operation:updateTeam:404
  Scenario Outline: Changing a resource of another organization is not found
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      <body>
      """
    When "alice" sends PATCH "<path>" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

    Examples:
      | path                                         | body                                                                                                  |
      | /api/platform/v1/organization/users/{gary.id} | { "data": { "type": "users", "id": "{gary.id}", "attributes": { "status": "deactivated" } } }         |
      | /api/platform/v1/organization/teams/{garyTeam.id} | { "data": { "type": "teams", "id": "{garyTeam.id}", "attributes": { "name": "Taken over" } } } |
      | /api/platform/v1/organization/invitations/{garyInvitation} | { "data": { "type": "invitations", "id": "{garyInvitation}", "attributes": { "status": "revoked" } } } |
      | /api/platform/v1/organization/roles/{garyRole.id} | { "data": { "type": "roles", "id": "{garyRole.id}", "attributes": { "name": "Taken over" } } } |
      | /api/platform/v1/organization/service-accounts/{garyBot.id} | { "data": { "type": "service-accounts", "id": "{garyBot.id}", "attributes": { "status": "suspended" } } } |
      | /api/platform/v1/webhook-subscriptions/{garyHook} | { "data": { "type": "webhook-subscriptions", "id": "{garyHook}", "attributes": { "status": "disabled" } } } |
      | /api/platform/v1/identity-providers/{garyIdp} | { "data": { "type": "identity-providers", "id": "{garyIdp}", "attributes": { "status": "disabled" } } } |
      | /api/platform/v1/organization/customer-services/{garyService} | { "data": { "type": "customer-services", "id": "{garyService}", "attributes": { "status": "disabled" } } } |
      | /api/platform/v1/organization/customer-modules/{garyModule} | { "data": { "type": "customer-modules", "id": "{garyModule}", "attributes": { "status": "disabled" } } } |
      | /api/platform/v1/auth/local-modules/{garyLocalModule} | { "data": { "type": "local-modules", "id": "{garyLocalModule}", "attributes": { "isEnabled": false } } } |

  @operation:deleteRole:404 @operation:deleteServiceAccount:404 @operation:deleteTeam:404 @operation:deleteUser:404 @operation:deleteUserSessions:404 @operation:resendInvitation:404
  Scenario Outline: Deleting or acting on a resource of another organization is not found
    Given the request header "If-Match" is "*"
    When "alice" sends <method> "<path>" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

    Examples:
      | method | path                                                                 |
      | DELETE | /api/platform/v1/identity-providers/{garyIdp}                        |
      | POST   | /api/platform/v1/identity-providers/{garyIdp}/test                   |
      | DELETE | /api/platform/v1/organization/teams/{garyTeam.id}                    |
      | DELETE | /api/platform/v1/organization/users/{gary.id}                        |
      | POST   | /api/platform/v1/organization/invitations/{garyInvitation}/resend    |
      | DELETE | /api/platform/v1/organization/users/{gary.id}/sessions               |
      | DELETE | /api/platform/v1/organization/users/{gary.id}/authorized-applications/{garyBot.id} |
      | DELETE | /api/platform/v1/organization/users/{gary.id}/sessions/{garySession} |
      | POST   | /api/platform/v1/organization/users/{gary.id}/mfa-factors/01900000-0012-7756-8e6b-6e6f776e0000/reset  |
      | DELETE | /api/platform/v1/auth/mfa-factors/01900000-0012-7756-8e6b-6e6f776e0000                         |
      | DELETE | /api/platform/v1/organization/roles/{garyRole.id}                    |
      | DELETE | /api/platform/v1/organization/service-accounts/{garyBot.id}          |
      | DELETE | /api/platform/v1/organization/service-accounts/{garyBot.id}/service-account-credentials/{garyBot.credentialId} |
      | DELETE | /api/platform/v1/webhook-subscriptions/{garyHook}                     |
      | DELETE | /api/platform/v1/organization/customer-services/{garyService}         |
      | DELETE | /api/platform/v1/organization/customer-modules/{garyModule}           |
      | DELETE | /api/platform/v1/auth/local-modules/{garyLocalModule}                 |
      | POST   | /api/platform/v1/webhook-subscriptions/{garyHook}/rotate-secret       |
      | POST   | /api/platform/v1/webhook-deliveries/{garyDelivery}/redeliver          |

  Scenario: New recovery codes for an app of another organization are not found
    When "alice" sends POST "/api/platform/v1/auth/mfa-factors/01900000-0012-7756-8e6b-6e6f776e0000/regenerate-recovery-codes" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

  Scenario Outline: An app of another organization is not found
    Given the request body is:
      """
      <body>
      """
    When "alice" sends POST "<path>" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

    Examples:
      | path                                                                 | body                                                                                     |
      | /api/platform/v1/auth/mfa-factors/01900000-0012-7756-8e6b-6e6f776e0000/verify | { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }                   |

  @operation:addTeamMembers:404 @operation:deleteTeamMembers:404
  Scenario Outline: Changing the members of another organization's team is not found
    Given the request body is:
      """
      { "data": [ { "type": "users", "id": "{alice.id}" } ] }
      """
    When "alice" sends <method> "/api/platform/v1/organization/teams/{garyTeam.id}/relationships/members" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

    Examples:
      | method |
      | POST   |
      | DELETE |

  @operation:moveMembersTeam:404
  Scenario: Moving members out of another organization's team is not found
    Given "alice" created the team "aliceTeam" in "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{garyTeam.id}", "relationships": { "target": { "data": { "type": "teams", "id": "{aliceTeam.id}" } }, "members": { "data": [ { "type": "users", "id": "{gary.id}" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{garyTeam.id}/move-members" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

  @operation:moveMembersTeam:422
  Scenario: Members cannot be moved to a team of another organization
    Given "alice" created the team "aliceTeam" in "acme"
    And "alice" added "alice" to the team "aliceTeam" in "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{aliceTeam.id}", "relationships": { "target": { "data": { "type": "teams", "id": "{garyTeam.id}" } }, "members": { "data": [ { "type": "users", "id": "{alice.id}" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{aliceTeam.id}/move-members" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/relationships/target/data"
    And the organization "acme" lists the relationship "team:{aliceTeam.id}#member@user:{alice.id}"

  @operation:addServiceAccountPermissions:404 @operation:addTeamPermissions:404 @operation:deleteServiceAccountPermissions:404 @operation:deleteServiceAccountRoles:404 @operation:deleteTeamPermissions:404 @operation:deleteUserPermissions:404 @operation:deleteUserRoles:404
  Scenario Outline: Giving or taking access in another organization is not found
    Given the request body is:
      """
      { "data": [ { "type": "<type>", "id": "<id>" } ] }
      """
    When "alice" sends <method> "<path>" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

    Examples:
      | method | path                                                                       | type        | id                    |
      | POST   | /api/platform/v1/organization/users/{gary.id}/relationships/roles          | roles       | {garyRole.id}         |
      | DELETE | /api/platform/v1/organization/users/{gary.id}/relationships/roles          | roles       | {garyRole.id}         |
      | POST   | /api/platform/v1/organization/users/{gary.id}/relationships/permissions    | permissions | platform.view_access  |
      | DELETE | /api/platform/v1/organization/users/{gary.id}/relationships/permissions    | permissions | platform.view_access  |
      | POST   | /api/platform/v1/organization/teams/{garyTeam.id}/relationships/roles      | roles       | {garyRole.id}         |
      | DELETE | /api/platform/v1/organization/teams/{garyTeam.id}/relationships/roles      | roles       | {garyRole.id}         |
      | POST   | /api/platform/v1/organization/teams/{garyTeam.id}/relationships/permissions | permissions | platform.view_access |
      | DELETE | /api/platform/v1/organization/teams/{garyTeam.id}/relationships/permissions | permissions | platform.view_access |
      | POST   | /api/platform/v1/organization/service-accounts/{garyBot.id}/relationships/roles | roles | {garyRole.id} |
      | DELETE | /api/platform/v1/organization/service-accounts/{garyBot.id}/relationships/roles | roles | {garyRole.id} |
      | POST   | /api/platform/v1/organization/service-accounts/{garyBot.id}/relationships/permissions | permissions | platform.view_access |
      | DELETE | /api/platform/v1/organization/service-accounts/{garyBot.id}/relationships/permissions | permissions | platform.view_access |

  @operation:createServiceAccountCredential:404
  Scenario: Creating a credential for a service account of another organization is not found
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "stolen" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{garyBot.id}/service-account-credentials" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

  Scenario: A role of another organization cannot be given
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{garyRole.id}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{alice.id}/relationships/roles" to tenant "acme"
    Then the response status is 422

  Scenario: The authorisation API answers nothing about another organization
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "tenant:{globex.id}", "permission": "member" },
        { "resource": "tenant:{globex.id}", "permission": "member", "subject": "user:{gary.id}" },
        { "resource": "team:{garyTeam.id}", "permission": "view", "subject": "user:{gary.id}" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false}]"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{globex.id}", "permission": "member" } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results" is "[{\"isAllowed\":false}]"
    Given the request header "Fundus-Consistency" is "full"
    When "alice" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=team&filter[permission]=view&filter[subject]=user:{gary.id}" to tenant "acme"
    Then the response value "/data" is "[]"
    Given the request header "Fundus-Consistency" is "full"
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=team&filter[resourceId]={garyTeam.id}" to tenant "acme"
    Then the response value "/data" is "[]"
    Given the request header "Fundus-Consistency" is "full"
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[subject]=team:{garyTeam.id}%23member" to tenant "acme"
    Then the response value "/data" is "[]"

  Scenario: The organization of the host is the only one
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response value "/data/id" is "{acme.id}"
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{globex.id}", "attributes": { "name": "Taken over" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 422
    When "gary" sends GET "/api/platform/v1/organization" to tenant "globex"
    Then the response value "/data/attributes/name" is "globex"

  @smoke
  Scenario: Lists leave out the other organization
    When "alice" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response lists the resource "{alice.id}"
    And the response does not list the resource "{gary.id}"
    When "alice" sends GET "/api/platform/v1/organization/users?filter[id]={gary.id}" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/invitations?filter[email]=gina.{scenario}@mail.test" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/roles?filter[builtIn]=none" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/users?filter[role]={garyRole.id}" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/webhook-deliveries" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/products?filter[isEnabled]=true" to tenant "acme"
    Then the response lists 0 resources

  @event:platform.organization.updated
  Scenario: Webhooks get only their own organization's events
    Given "gary" subscribed the webhook receiver of tenant "globex" to "platform.organization.updated"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "name": "Acme renamed" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200
    And the webhook receiver receives no delivery of "platform.organization.updated"
