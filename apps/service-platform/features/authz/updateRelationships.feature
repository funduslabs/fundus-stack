Feature: Change relationships in a product's namespace
  Only product principals write raw relationships, in their own namespace
  and tenant; platform relationships change only through resource
  endpoints, so each change emits its event. Users are refused. Product
  credentials come with the registry.

  Background:
    Given an organization "acme" with the owner "alice"
    And the request header "Content-Type" is "application/json"

  Scenario: A user never writes raw relationships
    Given the request body is:
      """
      { "updates": [ { "operation": "touch", "relationship": { "resource": "team:tea_1", "relation": "member", "subject": "user:{alice.id}" } } ] }
      """
    When "alice" sends PATCH "/api/platform/v1/authz/relationships" to tenant "acme"
    Then the response status is 403
    And the response content type is "application/json"
    And the response is the error "permission_not_held"
    And the response matches the documented schema
    And SpiceDB has no relationship "team:tea_1#member@user:{alice.id}"

  Scenario: A malformed batch is a bad request
    Given the request body is:
      """
      { "updates": [ { "operation": "upsert", "relationship": { "resource": "team:tea_1", "relation": "member", "subject": "user:{alice.id}" } } ] }
      """
    When "alice" sends PATCH "/api/platform/v1/authz/relationships" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: Without a session nothing is written
    Given the request body is:
      """
      { "updates": [ { "operation": "touch", "relationship": { "resource": "team:tea_1", "relation": "member", "subject": "user:usr_1" } } ] }
      """
    When I send PATCH "/api/platform/v1/authz/relationships" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "updates": [ { "operation": "touch", "relationship": { "resource": "team:tea_1", "relation": "member", "subject": "user:usr_1" } } ] }
      """
    When "alice" sends PATCH "/api/platform/v1/authz/relationships" to tenant "acme"
    Then the response status is 429
