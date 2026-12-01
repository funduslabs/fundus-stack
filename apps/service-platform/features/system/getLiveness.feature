Feature: Liveness
  `GET /health/live` reports that the process runs, at the host root on
  every host, before tenant resolution and authentication.

  Scenario: The process is live
    When I send GET "/health/live"
    Then the response status is 200
    And the response content type is "application/health+json"
    And the response header "Cache-Control" is "no-store"
    And the response body contains:
      """
      { "status": "pass" }
      """
    And the response matches the documented schema

  Scenario: Probes may ask with HEAD, on any host
    Given a tenant "acme"
    When I send HEAD "/health/live" to tenant "acme"
    Then the response status is 200
    And the response content type is "application/health+json"

  Scenario: Health endpoints answer only GET
    When I send POST "/health/live"
    Then the response status is 405
    And the response header "Allow" is "GET"
    And the response is the error "method_not_allowed"
