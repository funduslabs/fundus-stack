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
    When SpiceDB answers again
    Then the service becomes ready
