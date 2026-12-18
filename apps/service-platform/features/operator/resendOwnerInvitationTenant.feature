Feature: Send the owner's invitation again
  `POST /tenants/{id}/resend-owner-invitation` mails the owner invitation of
  a tenant again with a new link and a new expiry; the old link stops
  working. It is no reset: a tenant whose owner accepted the invitation is a
  conflict.

  Background:
    Given "olga" is signed in as an operator
    And a tenant "acme" with the invited owner "alice"

  @operation:resendOwnerInvitationTenant:200
  @event:platform.tenant.owner_invitation_resent
  Scenario: The owner gets a new link and the old one stops working
    Given "alice" receives a mail with the subject "You are invited to acme"
    And I remember the text matching "token=([\w-]+)" in the mail as "firstToken"
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/resend-owner-invitation"
    Then the response status is 200
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response value "/data/id" is "{acme.id}"
    And the outbox of tenant "acme" holds 1 "platform.tenant.owner_invitation_resent" event by the operator "{olga.email}" with a time
    And "alice" receives 2 mails with the subject "You are invited to acme"
    And the mail contains "https://{acme.host}/invitations/accept#token="
    And I remember the text matching "token=([\w-]+)" in the mail as "secondToken"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{firstToken}", "displayName": "Alice" } } }
      """
    When I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    Then the response status is 422
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{secondToken}", "displayName": "Alice" } } }
      """
    When I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    Then the response status is 201

  @operation:resendOwnerInvitationTenant:200
  Scenario: An expired owner invitation is sent again
    Given "alice" receives a mail with the subject "You are invited to acme"
    When 16 seconds pass
    And "olga" sends POST "/api/platform/v1/tenants/{acme.id}/resend-owner-invitation"
    Then the response status is 200
    And "alice" receives 2 mails with the subject "You are invited to acme"
    And I remember the text matching "token=([\w-]+)" in the mail as "token"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "invitation-acceptances", "attributes": { "token": "{token}", "displayName": "Alice" } } }
      """
    When I send POST "/api/platform/v1/auth/invitation-acceptances" to tenant "acme"
    Then the response status is 201

  @operation:resendOwnerInvitationTenant:409
  Scenario: A tenant whose owner accepted the invitation is a conflict
    Given an organization "globex" with the owner "carol"
    When "olga" sends POST "/api/platform/v1/tenants/{globex.id}/resend-owner-invitation"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @operation:resendOwnerInvitationTenant:404
  Scenario: An unknown tenant is not found
    When "olga" sends POST "/api/platform/v1/tenants/01900000-0001-7756-8e6b-6e6f776e0000/resend-owner-invitation"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:resendOwnerInvitationTenant:404
  Scenario: Tenant origins do not serve the operation
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/resend-owner-invitation" to tenant "acme"
    Then the response status is 404

  @operation:resendOwnerInvitationTenant:401
  Scenario: Sending the invitation again needs an operator session
    When I send POST "/api/platform/v1/tenants/{acme.id}/resend-owner-invitation"
    Then the response status is 401
    And the response matches the documented schema

  @operation:resendOwnerInvitationTenant:403
  Scenario: Sending the invitation again needs the permission operator
    Given "otto" is signed in as an operator who does not hold the permission operator
    When "otto" sends POST "/api/platform/v1/tenants/{acme.id}/resend-owner-invitation"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:resendOwnerInvitationTenant:429
  Scenario: Requests per client are limited
    Given "olga" has used up the rate limit
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/resend-owner-invitation"
    Then the response status is 429
    And the response matches the documented schema
