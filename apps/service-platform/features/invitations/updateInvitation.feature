Feature: Revoke an invitation
  Admins with `platform.manage_users` (owners for now) revoke a pending
  invitation with the current `ETag` in `If-Match`; its link stops working.
  Only `status: revoked` is accepted.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    And I remember the response value "/data/id" as "invitation"
    And I remember the response header "ETag" as "etag"

  @operation:updateInvitation:200
  @event:platform.invitation.revoked
  Scenario: An owner revokes an invitation
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.invitation.revoked"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "invitations", "id": "{invitation}", "attributes": { "status": "revoked" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "revoked"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.invitation.revoked"
    And the delivery value "/data/invitationId" is "{invitation}"

  @operation:updateInvitation:200 @operation:updateInvitation:409
  Scenario: A revoked invitation cannot be revoked again
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "invitations", "id": "{invitation}", "attributes": { "status": "revoked" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "invitations", "id": "{invitation}", "attributes": { "status": "revoked" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @operation:updateInvitation:422
  Scenario: Only revoking is accepted
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "invitations", "id": "{invitation}", "attributes": { "status": "accepted" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/status"
    And the response matches the documented schema

  @operation:updateInvitation:412
  Scenario: A change with an outdated ETag is refused
    Given the request header "If-Match" is "outdated"
    And the request body is:
      """
      { "data": { "type": "invitations", "id": "{invitation}", "attributes": { "status": "revoked" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"

  @operation:updateInvitation:428
  Scenario: A change without If-Match needs a precondition
    Given the request body is:
      """
      { "data": { "type": "invitations", "id": "{invitation}", "attributes": { "status": "revoked" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    Then the response status is 428

  @operation:updateInvitation:403
  Scenario: A member without the permission gets forbidden
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "invitations", "id": "{invitation}", "attributes": { "status": "revoked" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:updateInvitation:401
  Scenario: Without a session nothing changes
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "invitations", "id": "{invitation}", "attributes": { "status": "revoked" } } }
      """
    When I send PATCH "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    Then the response status is 401

  @operation:updateInvitation:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "invitations", "id": "{invitation}", "attributes": { "status": "revoked" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    Then the response status is 429
