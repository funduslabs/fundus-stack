Feature: Access tokens act as their service account everywhere
  One API for every principal: the access token of a service account acts
  as that account in every module, with exactly the rights SpiceDB gives it.
  Tokens stop working at once when their service account is suspended, and
  when its owner is deactivated. Sign-in, sessions and authenticator apps
  accept only a browser session.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  Scenario: Organization: a service account with the permission changes the organization
    Given the organization "acme" has the service account "robot" with the permissions "platform.manage_organization"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.organization.updated"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "name": "Acme by robot" } } }
      """
    When "robot" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200
    And the webhook receiver receives a delivery of "platform.organization.updated" whose "/actor/type" is "service_account"
    And the delivery value "/actor/id" is "{robot.id}"

  @smoke
  Scenario: Directory: a service account manages teams and joins one
    Given the organization "acme" has the service account "robot" with the permissions "platform.manage_teams,platform.view_directory"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Robots" } } }
      """
    When "robot" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 201
    And I remember the response value "/data/id" as "robots"
    Given the request body is:
      """
      { "data": [ { "type": "service-accounts", "id": "{robot.id}" } ] }
      """
    When "robot" sends POST "/api/platform/v1/organization/teams/{robots}/relationships/members" to tenant "acme"
    Then the response status is 204
    And the organization "acme" lists the relationship "team:{robots}#member@service_account:{robot.id}"
    When "robot" sends GET "/api/platform/v1/organization/teams/{robots}/relationships/members" to tenant "acme"
    Then the response value "/data/0/type" is "service-accounts"

  Scenario: Access: a service account holds what its team's role gives
    Given the organization "acme" has the service account "robot"
    And "alice" created the team "auditors" in "acme"
    And "alice" created the role "auditor" with the permissions "platform.view_access" in "acme"
    And "alice" gave the role "auditor" to the team "auditors" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "service-accounts", "id": "{robot.id}" } ] }
      """
    And "alice" sends POST "/api/platform/v1/organization/teams/{auditors.id}/relationships/members" to tenant "acme"
    When "robot" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 200
    And the response lists 4 resources
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "platform_view_access" },
        { "resource": "tenant:{acme.id}", "permission": "platform_manage_users" }
      ] } } }
      """
    When "robot" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":false}]"

  Scenario: Webhooks: a service account with the permission subscribes an endpoint
    Given the organization "acme" has the service account "robot" with the permissions "platform.manage_webhooks"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "{webhookReceiver}", "eventTypes": ["platform.webhook_subscription.*"] } } }
      """
    When "robot" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 201
    And the webhook receiver receives a delivery of "platform.webhook_subscription.created" whose "/actor/id" is "{robot.id}"

  Scenario: Identity: an access token is no session and opens no authenticator app
    Given the organization "acme" has the service account "robot"
    When "robot" sends GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 401
    When "robot" sends GET "/api/platform/v1/auth/mfa-factors/01900000-0012-7756-8e6b-6e6f776e0000/recovery-codes" to tenant "acme"
    Then the response status is 401
    When "robot" sends GET "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    Then the response status is 401
    When "robot" sends GET "/api/platform/v1/organization/users/{bob.id}/mfa-factors" to tenant "acme"
    Then the response status is 401
    When "robot" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa-factors/01900000-0012-7756-8e6b-6e6f776e0000/reset" to tenant "acme"
    Then the response status is 401

  Scenario: Identity: a service account is no user
    Given the organization "acme" has the service account "robot"
    When "robot" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 404

  Scenario: A token of one organization is unknown in another
    Given an organization "globex" with the owner "gary"
    And the organization "globex" has the service account "garyBot" with the permissions "platform.view_directory"
    When "garyBot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    When "garyBot" sends GET "/api/platform/v1/organization/users" to tenant "globex"
    Then the response status is 200

  Scenario Outline: A malformed or unknown bearer token is unauthenticated
    Given "mallory" uses the bearer token "<token>"
    When "mallory" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

    Examples:
      | token                 |
      | fcat_not-a-real-token |
      | removed-token-format  |
      | fcat_                 |

  Scenario: Deactivating a user suspends its service accounts and ends their credentials
    Given "alice" gave the role "admin" to "bob" in "acme"
    And "bob" subscribed the webhook receiver of tenant "acme" to "platform.service_account_credential.revoked,platform.service_account.suspended"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "attributes": { "name": "bob-bot" },
        "relationships": { "owner": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/service-accounts" to tenant "acme"
    And I remember the response value "/data/id" as "bobBot.id"
    And "alice" signed in the service account "bobBot" in "acme" with a new client secret
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200
    And the webhook receiver receives a delivery of "platform.service_account.suspended" whose "/data/serviceAccountId" is "{bobBot.id}"
    And the delivery value "/data/reason" is "owner_deactivated"
    And the webhook receiver receives a delivery of "platform.service_account_credential.revoked" whose "/data/credentialId" is "{bobBot.credentialId}"
    And the delivery value "/data/reason" is "service_account_suspended"
    When "bobBot" sends GET "/api/platform/v1/organization/service-accounts/{bobBot.id}" to tenant "acme"
    Then the response status is 401

  @event:platform.service_account.suspended
  Scenario: Service accounts keep working when the organization says so
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "settings": { "serviceAccounts": { "onOwnerDeactivated": "keep" } } } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    And "alice" gave the role "admin" to "bob" in "acme"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "attributes": { "name": "bob-bot" },
        "relationships": { "owner": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/service-accounts" to tenant "acme"
    And I remember the response value "/data/id" as "bobBot.id"
    And "alice" signed in the service account "bobBot" in "acme" with a new client secret
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.user.deactivated,platform.service_account.suspended"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the webhook receiver receives a delivery of "platform.user.deactivated"
    And the webhook receiver receives no delivery of "platform.service_account.suspended"
    When "bobBot" sends GET "/api/platform/v1/organization/service-accounts/{bobBot.id}" to tenant "acme"
    Then the response status is 200
