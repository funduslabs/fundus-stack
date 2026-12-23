Feature: Update a user, deactivate or reactivate
  Admins with `platform.manage_users` (owners for now) change users with
  the current `ETag` in `If-Match`. Deactivation ends the user's access at
  once and revokes its sessions; reactivation lets it sign in again. Every
  change emits its event, which reaches the organization's webhooks. The
  organization keeps at least one active owner, and, while it enforces
  single sign-on, at least one active break-glass user.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"

  @smoke @operation:updateUser:200
  Scenario: An owner deactivates a member
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.user.*, platform.session.revoked"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "deactivated"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.user.deactivated"
    And the delivery value "/data/userId" is "{bob.id}"
    And the delivery is signed with the secret "{webhookSecret}"
    And the webhook receiver receives a delivery of "platform.session.revoked"
    And the delivery value "/data/reason" is "user_deactivated"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401

  @operation:updateUser:200
  @event:platform.user.reactivated
  Scenario: An owner reactivates a user, whose old sessions stay revoked
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.user.reactivated, platform.session.revoked"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "deactivated"
    And the webhook receiver receives a delivery of "platform.session.revoked"
    And the request header "If-Match" is "{deactivated}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "active" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"
    And the webhook receiver receives a delivery of "platform.user.reactivated"
    And the delivery value "/data/userId" is "{bob.id}"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    Given "bob" signs in to "acme" again
    When "bob" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200

  @operation:updateUser:200
  @event:platform.user.updated
  Scenario: An owner renames a user
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.user.updated"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "displayName": "Robert", "locale": "de" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/displayName" is "Robert"
    And the response value "/data/attributes/locale" is "de"
    And the webhook receiver receives a delivery of "platform.user.updated"
    And the delivery value "/data/changed" is "[\"displayName\",\"locale\"]"

  @operation:updateUser:200
  Scenario: An owner who is not the last one can be deactivated
    Given the organization "acme" has the owner "carol"
    And "alice" sends GET "/api/platform/v1/organization/users/{carol.id}" to tenant "acme"
    And I remember the response header "ETag" as "carolEtag"
    And the request header "If-Match" is "{carolEtag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{carol.id}", "attributes": { "status": "deactivated" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{carol.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "deactivated"

  @operation:updateUser:409
  Scenario: The last active owner cannot be deactivated
    Given "alice" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    And I remember the response header "ETag" as "aliceEtag"
    And the request header "If-Match" is "{aliceEtag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{alice.id}", "attributes": { "status": "deactivated" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 409
    And the response is the error "last_owner"
    And the response matches the documented schema

  @operation:updateUser:409
  Scenario Outline: With single sign-on enforced, the last active break-glass user stays (<attributes>)
    Given "alice" made "bob" a break-glass user in "acme"
    And "alice" added the identity provider "Acme" to "acme"
    And "alice" enforced single sign-on in "acme"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": <attributes> } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 409
    And the response is the error "break_glass_user_required"
    And the error source pointer is "<pointer>"
    And the response matches the documented schema

    Examples:
      | attributes                   | pointer                       |
      | { "status": "deactivated" }  | /data/attributes/status       |
      | { "isBreakGlass": false }    | /data/attributes/isBreakGlass |

  @operation:updateUser:200
  Scenario: With single sign-on enforced, a break-glass user goes while another stays
    Given the organization "acme" has the member "carol"
    And "alice" made "bob" a break-glass user in "acme"
    And "alice" made "carol" a break-glass user in "acme"
    And "alice" added the identity provider "Acme" to "acme"
    And "alice" enforced single sign-on in "acme"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "deactivated"
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{carol.id}", "attributes": { "isBreakGlass": false } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{carol.id}" to tenant "acme"
    Then the response status is 409
    And the response is the error "break_glass_user_required"

  @operation:updateUser:200 @operation:updateUser:409
  Scenario: An externalId another user has is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "externalId": "ext-{scenario}" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And "alice" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    And I remember the response header "ETag" as "aliceEtag"
    And the request header "If-Match" is "{aliceEtag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{alice.id}", "attributes": { "externalId": "ext-{scenario}" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 409
    And the response is the error "external_id_taken"
    And the error source pointer is "/data/attributes/externalId"

  @operation:updateUser:412
  Scenario: A change with an outdated ETag is refused
    Given the request header "If-Match" is "outdated"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "displayName": "Late" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:updateUser:428
  Scenario: A change without If-Match needs a precondition
    Given the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "displayName": "Blind" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"

  @operation:updateUser:422
  Scenario: A document for another user is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{alice.id}", "attributes": { "displayName": "Mixed up" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/id"
    And the response matches the documented schema

  @operation:updateUser:403
  Scenario: A member without the permission is refused
    Given "bob" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    And I remember the response header "ETag" as "aliceEtag"
    And the request header "If-Match" is "{aliceEtag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{alice.id}", "attributes": { "status": "deactivated" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:updateUser:404
  Scenario: An unknown user is not found
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "01900000-0000-7756-8e6b-6e6f{scenario}", "attributes": { "displayName": "Nobody" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/01900000-0000-7756-8e6b-6e6f{scenario}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:updateUser:401
  Scenario: Without a session nothing changes
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "displayName": "Anonymous" } } }
      """
    When I send PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:updateUser:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "displayName": "Again" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
