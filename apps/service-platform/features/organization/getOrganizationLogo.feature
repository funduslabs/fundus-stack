Feature: Get the logo of your organization
  Every member of an organization reads its logo: a PNG that the platform
  drew, inside a JSON:API document. No address serves what somebody uploaded.

  Background:
    Given an organization "acme" with the owner "alice"

  @operation:getOrganizationLogo:200
  Scenario: Without a logo the image is null
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 200
    And the response value "/data/type" is "logos"
    And the response value "/data/id" is "{acme.id}"
    And the response value "/data/attributes/image" is "null"
    And the response has no value "/data/attributes/background"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getOrganizationLogo:200
  Scenario: A member reads the logo, and another organization does not
    Given an organization "globex" with the owner "gary"
    And the organization "acme" has the member "bob"
    And "alice" sends GET "/api/platform/v1/organization/logo" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body sets the logo of "acme" to the file "square.png"
    And "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    When "bob" sends GET "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 200
    And the logo is a PNG of 128 × 128 pixels without metadata
    And the response header "ETag" is "{etag}"
    # Opened directly, the address shows data that no browser runs.
    And the response header "Content-Type" is "application/vnd.api+json"
    And the response header "X-Content-Type-Options" is "nosniff"
    And the response header "Content-Security-Policy" is "default-src 'none'; sandbox"
    When "bob" sends GET "/api/platform/v1/organization/logo?fields[logos]=background" to tenant "acme"
    Then the response status is 200
    And the response header "ETag" is "{etag}"
    And the response has no value "/data/attributes/image"
    When "gary" sends GET "/api/platform/v1/organization/logo" to tenant "globex"
    Then the response status is 200
    And the response value "/data/attributes/image" is "null"

  @operation:getOrganizationLogo:401
  Scenario: Without a session the logo is not shown
    When I send GET "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:getOrganizationLogo:403
  Scenario: A suspended organization does not show its logo
    Given "olga" is signed in as an operator
    And "olga" sets the status of tenant "acme" to "suspended"
    When "alice" sends GET "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 403
    And the response is the error "tenant_suspended"
    And the response matches the documented schema

  @operation:getOrganizationLogo:404
  Scenario: The operator address has no logo
    Given "olga" is signed in as an operator
    When "olga" sends GET "/api/platform/v1/organization/logo"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getOrganizationLogo:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
