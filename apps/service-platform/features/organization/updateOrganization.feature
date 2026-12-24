Feature: Update your organization
  Admins with `platform.manage_organization` (owners for now) change the
  organization's name, default locale and settings. The change needs the
  current `ETag` in `If-Match` and emits `platform.organization.updated`, which
  reaches the organization's webhooks. Single sign-on is enforced only while
  the organization has an active identity provider and an active break-glass
  user, so nobody is locked out.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    And I remember the response header "ETag" as "etag"

  @smoke @operation:updateOrganization:200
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

  @operation:updateOrganization:200
  Scenario: An owner enforces single sign-on and turns on just-in-time provisioning
    Given the organization "acme" has the member "bob"
    And "alice" made "bob" a break-glass user in "acme"
    And "alice" added the identity provider "Acme" to "acme"
    And "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    Then the response value "/data/attributes/settings/security/isSsoEnforced" is "false"
    And the response value "/data/attributes/settings/security/isJustInTimeProvisioningEnabled" is "false"
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "settings": { "security": { "isSsoEnforced": true, "isJustInTimeProvisioningEnabled": true } } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/settings/security/isSsoEnforced" is "true"
    And the response value "/data/attributes/settings/security/isJustInTimeProvisioningEnabled" is "true"
    And the response value "/data/attributes/settings/security/isMfaRequired" is "false"
    And the response matches the documented schema

  @operation:updateOrganization:409
  Scenario: Single sign-on is not enforced without an active identity provider
    Given the organization "acme" has the member "bob"
    And "alice" made "bob" a break-glass user in "acme"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "attributes": { "name": "Off", "issuer": "https://off.example.com", "clientId": "fundus", "clientSecret": "s3cr3t", "status": "disabled" } } }
      """
    And "alice" sends POST "/api/platform/v1/identity-providers" to tenant "acme"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "settings": { "security": { "isSsoEnforced": true } } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 409
    And the response is the error "identity_provider_required"
    And the error source pointer is "/data/attributes/settings/security/isSsoEnforced"
    And the response matches the documented schema

  @operation:updateOrganization:409
  Scenario: Single sign-on is not enforced without an active break-glass user
    Given "alice" added the identity provider "Acme" to "acme"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "settings": { "security": { "isSsoEnforced": true } } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 409
    And the response is the error "break_glass_user_required"
    And the error source pointer is "/data/attributes/settings/security/isSsoEnforced"
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response value "/data/attributes/settings/security/isSsoEnforced" is "false"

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

  @operation:getOrganization:200
  Scenario Outline: An owner can change neither the demo mark nor the end date
    Given a demo "beta" that ends at "2099-01-15T10:00:00.000Z" with the owner "bella"
    And "bella" sends GET "/api/platform/v1/organization" to tenant "beta"
    And I remember the response header "ETag" as "betaEtag"
    And the request header "If-Match" is "{betaEtag}"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{beta.id}", "attributes": <attributes> } }
      """
    When "bella" sends PATCH "/api/platform/v1/organization" to tenant "beta"
    Then the response status is 400
    And the response is the error "invalid_request"
    When "bella" sends GET "/api/platform/v1/organization" to tenant "beta"
    Then the response header "ETag" is "{betaEtag}"

    Examples:
      | attributes                                  |
      | { "isDemo": false }                         |
      | { "expiresAt": "2099-02-15T10:00:00.000Z" } |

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
