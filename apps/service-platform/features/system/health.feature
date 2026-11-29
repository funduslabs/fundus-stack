Feature: Health endpoints
  The service reports liveness and readiness at the host root, outside the
  API document, before tenant resolution and authentication.

  Scenario: The process is live
    When I send GET "/health/live"
    Then the response status is 200
    And the response content type is "application/health+json"
    And the response header "Cache-Control" is "no-store"
    And the response body contains:
      """
      { "status": "pass" }
      """

  Scenario: The service is ready when every readiness check passes
    When I send GET "/health/ready"
    Then the response status is 200
    And the response content type is "application/health+json"
    And the response body contains:
      """
      { "status": "pass" }
      """

  Scenario: Health endpoints answer only GET
    When I send POST "/health/live"
    Then the response status is 405
    And the response header "Allow" is "GET"
    And the response is the error "method_not_allowed"
