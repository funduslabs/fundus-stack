Feature: Update your organization
  Admins with `platform.manage_organization` (owners for now) change the
  organization's name, default locale and settings. The change needs the
  current `ETag` in `If-Match` and emits `platform.organization.updated`, which
  reaches the organization's webhooks.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    And I remember the response header "ETag" as "etag"

  @operation:updateOrganization:200
  Scenario: An owner renames the organization
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.organization.*"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "name": "Acme Corporation" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "Acme Corporation"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.organization.updated"
    And the delivery value "/tenantId" is "{acme.id}"
    And the delivery value "/data/organizationId" is "{acme.id}"
    And the delivery value "/data/changed" is "[\"name\"]"
    And the delivery value "/actor/id" is "{alice.id}"
    And the delivery is signed with the secret "{webhookSecret}"

  @operation:updateOrganization:200
  Scenario: An owner requires MFA and the other settings stay
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "defaultLocale": "de", "settings": { "security": { "isMfaRequired": true } } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/defaultLocale" is "de"
    And the response value "/data/attributes/settings/security/isMfaRequired" is "true"
    And the response value "/data/attributes/settings/serviceAccounts/onOwnerDeactivated" is "suspend"
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response value "/data/attributes/settings/security/isMfaRequired" is "true"

  @operation:updateOrganization:412
  Scenario: A change with an outdated ETag is refused
    Given the request header "If-Match" is "outdated"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "name": "Too late" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:updateOrganization:428
  Scenario: A change without If-Match needs a precondition
    Given the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "name": "Blind" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:updateOrganization:422
  Scenario: A document for another organization is refused
    Given a tenant "globex"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{globex.id}", "attributes": { "name": "Taken over" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/id"
    And the response matches the documented schema

  @operation:updateOrganization:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "name": "Bob's" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:updateOrganization:401
  Scenario: Without a session nothing changes
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "name": "Anonymous" } } }
      """
    When I send PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:updateOrganization:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "name": "Again" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
