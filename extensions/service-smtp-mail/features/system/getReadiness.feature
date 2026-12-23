Feature: Readiness of the service (getReadiness)

  @operation:getReadiness:200
  Scenario: The service is ready, also while its mail server is down
    Given the configuration "down" of the service
    When a probe asks "/health/ready"
    Then the answer is 200
    And the answer has "/data/attributes/status" "pass"
