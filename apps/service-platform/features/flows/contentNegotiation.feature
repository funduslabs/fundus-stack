Feature: Content negotiation
  Every operation checks `Accept` against the media type of its success
  response (406) and `Content-Type` against the documented request body
  (415) before it validates anything else.

  Background:
    Given a tenant "acme"

  Scenario: An Accept header that rules out JSON:API is not acceptable
    Given the request header "Accept" is "text/html"
    When I send GET "/api/platform/v1/auth/sign-ins/01900000-0005-7616-8263-313233000000" to tenant "acme"
    Then the response status is 406
    And the response is the error "not_acceptable"
    And the error source header is "Accept"

  Scenario: Plain JSON is not accepted where the document says JSON:API
    Given the request header "Content-Type" is "application/json"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "alice@example.com" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 415
    And the response is the error "unsupported_media_type"

  Scenario: JSON:API with media type parameters is not accepted
    Given the request header "Content-Type" is "application/vnd.api+json; version=2"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "alice@example.com" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 415
    And the response is the error "unsupported_media_type"
