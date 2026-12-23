Feature: Readiness
  `GET /api/platform/v1/health/ready` runs every readiness check, on every
  host, before tenant resolution and authentication.

  Background:
    Given the requests of the scenario go to the platform behind the gateway

  @smoke @operation:getReadiness:200
  Scenario: The service is ready when every readiness check passes
    When I send GET "/api/platform/v1/health/ready"
    Then the response status is 200
    And the response content type is "application/vnd.api+json"
    And the response has the header "ETag"
    And the response body contains:
      """
      { "data": { "type": "health-checks", "id": "ready", "attributes": { "status": "pass" } } }
      """
    And the response matches the documented schema

  @operation:getReadiness:200
  Scenario: Readiness reports the database and SpiceDB checks
    When I send GET "/api/platform/v1/health/ready"
    Then the response status is 200
    And the response body contains:
      """
      {
        "data": {
          "attributes": {
            "status": "pass",
            "checks": {
              "postgres:connection": [{ "status": "pass" }],
              "spicedb:connection": [{ "status": "pass" }]
            }
          }
        }
      }
      """

  @operation:getReadiness:503 @exclusive
  Scenario: The service is not ready while PostgreSQL does not answer
    When PostgreSQL stops answering
    And I send GET "/api/platform/v1/health/ready"
    Then the response status is 503
    And the response value "/errors/0/code" is "unavailable"
    And the response value "/errors/0/meta/check" is "postgres:connection"
    And the response body contains:
      """
      {
        "meta": {
          "checks": {
            "postgres:connection": [{ "status": "fail" }],
            "spicedb:connection": [{ "status": "pass" }]
          }
        }
      }
      """
    When PostgreSQL answers again
    Then the service becomes ready

  @operation:getReadiness:503
  Scenario: The service is not ready while SpiceDB does not answer
    When SpiceDB stops answering
    And I send GET "/api/platform/v1/health/ready"
    Then the response status is 503
    And the response value "/errors/0/code" is "unavailable"
    And the response value "/errors/0/meta/check" is "spicedb:connection"
    And the response body contains:
      """
      {
        "meta": {
          "checks": {
            "postgres:connection": [{ "status": "pass" }],
            "spicedb:connection": [{ "status": "fail" }]
          }
        }
      }
      """
    And the response matches the documented schema
    When SpiceDB answers again
    Then the service becomes ready

  @operation:getReadiness:429
  Scenario: The gateway limits the requests per client
    Given the requests of the scenario go through the gateway again
    And I have used up my rate limit
    When I send GET "/api/platform/v1/health/ready"
    Then the response status is 429
    And the response has the header "Retry-After"
    And the response is the error "rate_limited"
    And the response matches the documented schema
