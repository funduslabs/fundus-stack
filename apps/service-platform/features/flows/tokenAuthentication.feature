Feature: Tokens act as their principal everywhere
  One API for every principal: a personal access token
  acts as its user and an API token as its service account in every
  module, with exactly the rights SpiceDB gives that principal. Tokens
  stop working at once when they are revoked or expire, or when their user
  is deactivated or their service account suspended. Sign-in, sessions and
  authenticator apps accept only a browser session.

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
    And SpiceDB has the relationship "team:{robots}#member@service_account:{robot.id}"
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
    And the response value "/data/attributes/results" is "[{\"allowed\":true},{\"allowed\":false}]"

  Scenario: Webhooks: a service account with the permission subscribes an endpoint
    Given the organization "acme" has the service account "robot" with the permissions "platform.manage_webhooks"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "{webhookReceiver}", "eventTypes": ["platform.webhook_subscription.*"] } } }
      """
    When "robot" sends POST "/api/platform/v1/webhook/subscriptions" to tenant "acme"
    Then the response status is 201
    And the webhook receiver receives a delivery of "platform.webhook_subscription.created" whose "/actor/id" is "{robot.id}"

  Scenario: Identity: a personal access token acts as its user, not for sessions or authenticator apps
    Given "bob" created the personal access token "cli" in "acme"
    When "cli" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{bob.id}"
    When "cli" sends GET "/api/platform/v1/organization/users/{bob.id}/sessions" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes/current" is "false"
    When "cli" sends GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 401
    When "cli" sends GET "/api/platform/v1/auth/mfa-factors/01900000-0012-7756-8e6b-6e6f776e0000/codes" to tenant "acme"
    Then the response status is 401
    When "cli" sends GET "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    Then the response status is 401
    When "cli" sends GET "/api/platform/v1/organization/users/{bob.id}/mfa" to tenant "acme"
    Then the response status is 401
    When "cli" sends POST "/api/platform/v1/organization/users/{bob.id}/mfa/01900000-0012-7756-8e6b-6e6f776e0000/reset" to tenant "acme"
    Then the response status is 401

  Scenario: Identity: a service account is no user
    Given the organization "acme" has the service account "robot"
    When "robot" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 404

  Scenario: A token of one organization is unknown in another
    Given an organization "globex" with the owner "gary"
    And the organization "globex" has the service account "garyBot" with the permissions "platform.view_directory"
    And "gary" created the personal access token "garyCli" in "globex"
    When "garyBot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    When "garyCli" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    When "garyBot" sends GET "/api/platform/v1/organization/users" to tenant "globex"
    Then the response status is 200

  Scenario: A malformed or unknown bearer token is unauthenticated
    Given "mallory" uses the bearer token "fpat_not-a-real-token"
    When "mallory" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  Scenario: An expired token stops working
    Given I remember the time in 2 seconds as "soon"
    And the request body is:
      """
      { "data": { "type": "personal-access-tokens", "attributes": { "name": "short", "expiresAt": "{soon}" } } }
      """
    And "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/tokens" to tenant "acme"
    And I remember the response value "/meta/secret" as "short"
    And "short" uses the bearer token "{short}"
    When "short" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    When 3 seconds pass
    And "short" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401

  Scenario: Deactivating a user revokes its tokens and suspends its service accounts
    Given "alice" gave the role "admin" to "bob" in "acme"
    And "bob" created the personal access token "cli" in "acme"
    And "bob" subscribed the webhook receiver of tenant "acme" to "platform.token.revoked,platform.service_account.suspended"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "attributes": { "name": "bob-bot" },
        "relationships": { "owner": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/service-accounts" to tenant "acme"
    And I remember the response value "/data/id" as "bobBot.id"
    And "alice" created the API token "bobBot" of the service account "bobBot" in "acme"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200
    And the webhook receiver receives a delivery of "platform.token.revoked" whose "/data/tokenId" is "{cli.tokenId}"
    And the delivery value "/data/reason" is "user_deactivated"
    And the webhook receiver receives a delivery of "platform.service_account.suspended" whose "/data/serviceAccountId" is "{bobBot.id}"
    And the delivery value "/data/reason" is "owner_deactivated"
    When "cli" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    When "bobBot" sends GET "/api/platform/v1/organization/service-accounts/{bobBot.id}" to tenant "acme"
    Then the response status is 401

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
    And "alice" created the API token "bobBot" of the service account "bobBot" in "acme"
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
