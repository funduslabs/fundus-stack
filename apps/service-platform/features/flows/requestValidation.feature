Feature: Request validation
  Every route validates path, query, headers and body with its zod schemas
  before it does any work (after the tenant, authentication and rate
  limits). Every problem is a JSON:API error that names its source.

  Background:
    Given an organization "acme" with the owner "alice"

  Scenario: A query parameter the document does not list is rejected
    When "alice" sends GET "/api/platform/v1/organization/users?colour=blue" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the error source parameter is "colour"
    And the response matches the documented schema

  Scenario: A query value outside the documented range is rejected
    When "alice" sends GET "/api/platform/v1/organization/users?page[size]=0" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "page[size]"
    And the response matches the documented schema

  Scenario: A path parameter that is no valid id is not found
    When "alice" sends GET "/api/platform/v1/organization/users/not-an-id" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: A body that is not JSON is rejected
    Given the request body is:
      """
      { "data":
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: A body that does not match the schema names the member
    Given the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": {} } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: A required body is missing
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  Scenario: An update without If-Match needs a precondition
    Given the request body is:
      """
      { "data": { "type": "users", "id": "01900000-0000-7616-8263-313233000000", "attributes": {} } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/01900000-0000-7616-8263-313233000000" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the error source header is "If-Match"
    And the response matches the documented schema

  Scenario: OAuth endpoints answer with OAuth errors
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      client_id=abc
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_request"
    And the response matches the documented schema
