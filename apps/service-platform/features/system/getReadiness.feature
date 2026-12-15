Feature: Readiness
  `GET /health/ready` runs every readiness check, at the host root on every
  host, before tenant resolution and authentication.

  Background:
    Given the requests of the scenario go to the platform behind the gateway

  Scenario: The service is ready when every readiness check passes
    When I send GET "/health/ready"
    Then the response status is 200
    And the response content type is "application/health+json"
    And the response body contains:
      """
      { "status": "pass" }
      """
    And the response matches the documented schema

  Scenario: Readiness reports the database and SpiceDB checks
    When I send GET "/health/ready"
    Then the response status is 200
    And the response body contains:
      """
      {
        "status": "pass",
        "checks": {
          "postgres:connection": [{ "status": "pass" }],
          "spicedb:connection": [{ "status": "pass" }]
        }
      }
      """

  Scenario: The service is not ready while PostgreSQL does not answer
    When PostgreSQL stops answering
    And I send GET "/health/ready"
    Then the response status is 503
    And the response body contains:
      """
      {
        "status": "fail",
        "checks": {
          "postgres:connection": [{ "status": "fail" }],
          "spicedb:connection": [{ "status": "pass" }]
        }
      }
      """
    When PostgreSQL answers again
    Then the service becomes ready

  Scenario: The service is not ready while SpiceDB does not answer
    When SpiceDB stops answering
    And I send GET "/health/ready"
    Then the response status is 503
    And the response body contains:
      """
      {
        "status": "fail",
        "checks": {
          "postgres:connection": [{ "status": "pass" }],
          "spicedb:connection": [{ "status": "fail" }]
        }
      }
      """
    And the response matches the documented schema
    When SpiceDB answers again
    Then the service becomes ready
