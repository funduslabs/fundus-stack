Feature: Delete relationships by filter
  Only product principals delete raw relationships, in their own
  namespace and tenant; `filter[resourceType]` is required so a call never
  empties a namespace by accident. Users are refused. Product credentials
  come with the registry.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" created the team "platform" in "acme"

  Scenario: A user never deletes raw relationships
    When "alice" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=team&filter[resourceId]={platform.id}" to tenant "acme"
    Then the response status is 403
    And the response content type is "application/json"
    And the response is the error "permission_not_held"
    And the response matches the documented schema
    And SpiceDB has the relationship "team:{platform.id}#tenant@tenant:{acme.id}"

  Scenario: The resource type is required
    When "alice" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceId]={platform.id}" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "filter[resourceType]"
    And the response matches the documented schema

  Scenario: Without a session nothing is deleted
    When I send DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=team" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=team" to tenant "acme"
    Then the response status is 429
