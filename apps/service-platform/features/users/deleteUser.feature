Feature: Delete a user (GDPR erasure)
  Admins with `platform.manage_users` delete a user with the current
  `ETag` in `If-Match`: it is pseudonymised, loses its roles, teams,
  sessions and tokens, is no longer found, and `platform.user.deleted` tells the
  products. Its address is free again. Service accounts it owns pass to the
  longest-standing active owner and keep working. The organization keeps at least one
  active owner, and, while it enforces single sign-on, at least one active
  break-glass user.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"

  @smoke @operation:deleteUser:204
  Scenario: An owner deletes a member
    Given "alice" created the team "eng" in "acme"
    And "alice" added "bob" to the team "eng" in "acme"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.user.deleted,platform.session.revoked,platform.team.member_removed"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the response has no body
    And the webhook receiver receives a delivery of "platform.user.deleted" whose "/data/userId" is "{bob.id}"
    And the webhook receiver receives a delivery of "platform.team.member_removed" whose "/data/memberId" is "{bob.id}"
    And the webhook receiver receives a delivery of "platform.session.revoked" whose "/data/reason" is "user_deleted"
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 404
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    Given the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "{bob.email}", "displayName": "Bob" } }, "meta": { "shouldSendWelcomeEmail": false } }
      """
    When "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 201

  @event:platform.service_account.updated
  Scenario: The service accounts of a deleted user pass to an owner and keep working
    Given the request body is:
      """
      { "data": { "type": "service-accounts", "attributes": { "name": "bob-bot" },
        "relationships": { "owner": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/service-accounts" to tenant "acme"
    And I remember the response value "/data/id" as "bobBot.id"
    And "alice" signed in the service account "bobBot" in "acme" with a new client secret
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.service_account.updated,platform.service_account.suspended"
    And the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.service_account.updated" whose "/data/serviceAccountId" is "{bobBot.id}"
    And the delivery value "/data/changed/0" is "owner"
    And the webhook receiver receives no delivery of "platform.service_account.suspended"
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{bobBot.id}" to tenant "acme"
    Then the response value "/data/relationships/owner/data/id" is "{alice.id}"
    And the response value "/data/attributes/status" is "active"
    When "bobBot" sends GET "/api/platform/v1/organization/service-accounts/{bobBot.id}" to tenant "acme"
    Then the response status is 200

  @operation:deleteUser:409
  Scenario: The last active owner cannot be deleted
    Given "alice" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    And I remember the response header "ETag" as "aliceEtag"
    And the request header "If-Match" is "{aliceEtag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 409
    And the response is the error "last_owner"
    And the response matches the documented schema

  @operation:deleteUser:409
  Scenario: With single sign-on enforced, the last active break-glass user cannot be deleted
    Given "alice" made "bob" a break-glass user in "acme"
    And "alice" added the identity provider "Acme" to "acme"
    And "alice" enforced single sign-on in "acme"
    And the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 409
    And the response is the error "break_glass_user_required"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200

  @operation:deleteUser:403
  Scenario: A member without manage_users cannot delete users
    Given the organization "acme" has the member "carl"
    And the request header "If-Match" is "{etag}"
    When "carl" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:deleteUser:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 412
    And the response matches the documented schema

  @operation:deleteUser:428
  Scenario: Without If-Match nothing is deleted
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 428
    And the response matches the documented schema

  @operation:deleteUser:401
  Scenario: Without a session nothing is deleted
    Given the request header "If-Match" is "{etag}"
    When I send DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 401
    And the response matches the documented schema

  @operation:deleteUser:429
  Scenario: Requests per client are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema
