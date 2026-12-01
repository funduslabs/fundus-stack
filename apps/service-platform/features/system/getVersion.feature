Feature: Version endpoint
  `GET /version` names the running build and the API versions it serves.

  Scenario: The version names the build and the API versions
    When I send GET "/version"
    Then the response status is 200
    And the response content type is "application/json"
    And the response body contains:
      """
      { "name": "service-platform", "apiVersions": ["v1"] }
      """
    And the response has the header "X-Request-Id"
    And the response matches the documented schema
