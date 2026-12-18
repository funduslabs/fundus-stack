Feature: Break-glass reset of a tenant owner's access
  `POST /tenants/{id}/reset-owner-access` is for a tenant whose owners can
  no longer sign in: the owner with the address loses every authenticator
  app, its recovery codes and its sessions and signs in with an email code
  again; an address without a user is invited as a new owner. The event
  `platform.tenant.owner_access_reset` is the one event about the work of an
  operator that reaches the tenant's webhooks as well as the internal
  subscribers; the sessions the reset ends are the operator's work and reach
  only the internal subscribers.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" that requires MFA with the owner "alice"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.tenant.owner_access_reset,platform.session.revoked"

  @operation:resetOwnerAccessTenant:200
  Scenario: An owner who lost the device signs in with an email code again
    Given the request body is:
      """
      { "data": { "type": "owner-access-resets", "attributes": { "email": "{alice.email}", "reason": "Ticket 4711: phone lost" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/reset-owner-access"
    Then the response status is 200
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response value "/data/id" is "{acme.id}"
    And the webhook receiver receives a delivery of "platform.tenant.owner_access_reset" whose "/data/userId" is "{alice.id}"
    And the delivery object "/data" has only the members "deletedFactorIds,tenantId,userId"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.owner_access_reset" whose "/data/userId" is "{alice.id}"
    And the webhook receiver receives no delivery of "platform.session.revoked"
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    Given I started a sign-in of "alice" to tenant "acme"
    And I verified the emailed code of "alice" at tenant "acme"
    Then the response value "/data/attributes/status" is "mfa_enrollment_required"

  @operation:resetOwnerAccessTenant:200
  @event:platform.tenant.owner_access_reset
  Scenario: An address without a user is invited as a new owner
    Given the request body is:
      """
      { "data": { "type": "owner-access-resets", "attributes": { "email": "nora.{scenario}@mail.test", "reason": "Every owner has left the company" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/reset-owner-access"
    Then the response status is 200
    And the webhook receiver receives a delivery of "platform.tenant.owner_access_reset"
    And the delivery object "/data" has only the members "invitationId,tenantId"
    And "nora" receives a mail with the subject "You are invited to acme"
    And the mail contains "https://{acme.host}/invitations/accept#token="

  @operation:resetOwnerAccessTenant:409
  Scenario: A user who is no owner is a conflict
    Given the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "owner-access-resets", "attributes": { "email": "{bob.email}", "reason": "Make bob an owner please" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/reset-owner-access"
    Then the response status is 409
    And the response is the error "not_owner"
    And the error source pointer is "/data/attributes/email"
    And the response matches the documented schema

  @operation:resetOwnerAccessTenant:404
  Scenario: An unknown tenant is not found
    Given the request body is:
      """
      { "data": { "type": "owner-access-resets", "attributes": { "email": "{alice.email}", "reason": "Ticket 4711: phone lost" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/01900000-0001-7756-8e6b-6e6f776e0000/reset-owner-access"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:resetOwnerAccessTenant:404
  Scenario: Tenant origins do not serve the reset
    Given the request body is:
      """
      { "data": { "type": "owner-access-resets", "attributes": { "email": "{alice.email}", "reason": "Ticket 4711: phone lost" } } }
      """
    When "alice" sends POST "/api/platform/v1/tenants/{acme.id}/reset-owner-access" to tenant "acme"
    Then the response status is 404

  @operation:resetOwnerAccessTenant:401
  Scenario: The reset needs an operator session
    Given the request body is:
      """
      { "data": { "type": "owner-access-resets", "attributes": { "email": "{alice.email}", "reason": "Ticket 4711: phone lost" } } }
      """
    When I send POST "/api/platform/v1/tenants/{acme.id}/reset-owner-access"
    Then the response status is 401
    And the response matches the documented schema

  @operation:resetOwnerAccessTenant:403
  Scenario: The reset needs the permission operator
    Given "otto" is signed in as an operator who does not hold the permission operator
    And the request body is:
      """
      { "data": { "type": "owner-access-resets", "attributes": { "email": "{alice.email}", "reason": "Ticket 4711: phone lost" } } }
      """
    When "otto" sends POST "/api/platform/v1/tenants/{acme.id}/reset-owner-access"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:resetOwnerAccessTenant:429
  Scenario: Requests per client are limited
    Given "olga" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "owner-access-resets", "attributes": { "email": "{alice.email}", "reason": "Ticket 4711: phone lost" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/reset-owner-access"
    Then the response status is 429
    And the response matches the documented schema
