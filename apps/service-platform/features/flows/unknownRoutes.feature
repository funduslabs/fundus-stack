Feature: Unknown routes
  A path that no operation of the API document has is a 404; a known path
  with another method is a 405 that lists the allowed methods. Both are
  answered before tenant resolution and authentication.

  Scenario: An unknown path is not found
    When I send GET "/api/platform/v1/nothing-here"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: A path outside the API is not found
    When I send GET "/"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: A known path with another method is not allowed
    Given a tenant "acme"
    When I send PUT "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 405
    And the response header "Allow" is "GET, PATCH"
    And the response is the error "method_not_allowed"
