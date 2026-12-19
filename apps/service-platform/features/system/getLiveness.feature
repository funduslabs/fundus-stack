Feature: Liveness
  `GET /api/platform/v1/health/live` reports that the process runs, on
  every host, before tenant resolution and authentication.

  @operation:getLiveness:200
  Scenario: The process is live
    When I send GET "/api/platform/v1/health/live"
    Then the response status is 200
    And the response content type is "application/vnd.api+json"
    And the response header "Cache-Control" is "no-store"
    And the response has the header "ETag"
    And the response body contains:
      """
      { "data": { "type": "health-checks", "id": "live", "attributes": { "status": "pass" } } }
      """
    And the response matches the documented schema

  Scenario: Probes may ask with HEAD, on any host
    Given a tenant "acme"
    When I send HEAD "/api/platform/v1/health/live" to tenant "acme"
    Then the response status is 200
    And the response content type is "application/vnd.api+json"

  Scenario: Health endpoints answer only GET
    Given a tenant "acme"
    When I send POST "/api/platform/v1/health/live" to tenant "acme"
    Then the response status is 405
    And the response header "Allow" is "GET"
    And the response is the error "method_not_allowed"

  @operation:getLiveness:429
  Scenario: The gateway limits the requests per client
    Given I have used up my rate limit
    When I send GET "/api/platform/v1/health/live"
    Then the response status is 429
    And the response has the header "Retry-After"
    And the response is the error "rate_limited"
    And the response matches the documented schema
