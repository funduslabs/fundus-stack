Feature: Get your organization
  Every member of an organization reads it on the organization's host. The
  `ETag` describes the whole organization, also when sparse fieldsets
  trim the document.

  Background:
    Given an organization "acme" with the owner "alice"

  @operation:getOrganization:200
  Scenario: A member reads the organization
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200
    And the response value "/data/type" is "organizations"
    And the response value "/data/id" is "{acme.id}"
    And the response value "/data/attributes/slug" is "{acme.slug}"
    And the response value "/data/attributes/host" is "{acme.host}"
    And the response value "/data/attributes/status" is "active"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getOrganization:200
  Scenario: Sparse fieldsets keep the ETag of the whole organization
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    When "alice" sends GET "/api/platform/v1/organization?fields[organizations]=name" to tenant "acme"
    Then the response status is 200
    And the response header "ETag" is "{etag}"
    And the response value "/data/attributes/name" is "acme"
    And the response has no value "/data/attributes/slug"

  @operation:getOrganization:200
  Scenario: The owner of a demo reads that it is one and when it ends
    Given a demo "beta" that ends at "2099-01-15T10:00:00.000Z" with the owner "bella"
    When "bella" sends GET "/api/platform/v1/organization" to tenant "beta"
    Then the response status is 200
    And the response value "/data/attributes/isDemo" is "true"
    And the response value "/data/attributes/expiresAt" is "2099-01-15T10:00:00.000Z"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response value "/data/attributes/isDemo" is "false"
    And the response has no value "/data/attributes/expiresAt"

  @operation:getOrganization:401
  Scenario: Without a session the organization is not shown
    When I send GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:getOrganization:404
  Scenario: The operator address has no organization
    Given "olga" is signed in as an operator
    When "olga" sends GET "/api/platform/v1/organization"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getOrganization:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
