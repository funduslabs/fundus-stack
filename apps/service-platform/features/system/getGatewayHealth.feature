Feature: The gateway's own endpoints
  `service-gateway` answers `GET /version`, `GET /health/live` and `GET /health/ready` itself, as JSON:API, at the host root on every
  host, and forwards every other request. It is ready once `service-platform` is.

  Scenario: The gateway names its build
    When I send GET "/version"
    Then the response status is 200
    And the response body contains:
      """
      { "data": { "type": "versions", "id": "service-gateway", "attributes": { "name": "service-gateway" } } }
      """
    And the response has the header "traceresponse"

  Scenario: The gateway is live
    When I send GET "/health/live"
    Then the response status is 200
    And the response content type is "application/vnd.api+json"

  Scenario: The gateway is ready while the platform is
    When I send GET "/health/ready"
    Then the response status is 200
    And the response body contains:
      """
      {
        "data": {
          "attributes": { "status": "pass", "checks": { "service-platform:connection": [{ "status": "pass" }] } }
        }
      }
      """

  Scenario: Every other request at an address reaches the platform, which answers for the host
    Given a tenant "acme"
    When I send GET "/api/platform/v1/nothing" to tenant "acme"
    Then the response status is 404
    And the response header "Via" is "1.1 fundus-gateway"
