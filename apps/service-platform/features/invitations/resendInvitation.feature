Feature: Resend an invitation with a new expiry
  Admins with `platform.manage_users` (owners for now) send a pending or
  expired invitation again; the new link replaces the old one.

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

  @operation:resendInvitation:200
  @event:platform.invitation.resent
  Scenario: An owner resends an expired invitation
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.invitation.resent"
    And 16 seconds pass
    When "alice" sends POST "/api/platform/v1/organization/invitations/{invitation}/resend" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "pending"
    And the response has the header "ETag"
    And the response matches the documented schema
    And "carol" receives 2 mails with the subject "You are invited to acme"
    And the webhook receiver receives a delivery of "platform.invitation.resent"
    Given "carol" accepted the invitation to "acme"
    When "carol" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200

  @operation:resendInvitation:409
  Scenario: A revoked invitation is not resent
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "invitations", "id": "{invitation}", "attributes": { "status": "revoked" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    When "alice" sends POST "/api/platform/v1/organization/invitations/{invitation}/resend" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @operation:resendInvitation:403
  Scenario: A member without the permission gets forbidden
    When "bob" sends POST "/api/platform/v1/organization/invitations/{invitation}/resend" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:resendInvitation:401
  Scenario: Without a session nothing is resent
    When I send POST "/api/platform/v1/organization/invitations/{invitation}/resend" to tenant "acme"
    Then the response status is 401

  @operation:resendInvitation:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends POST "/api/platform/v1/organization/invitations/{invitation}/resend" to tenant "acme"
    Then the response status is 429
