Feature: Liveness of the process (getLiveness)

  @smoke @operation:getLiveness:200
  Scenario: The service is live
    Given the configuration "plain" of the service
    When a probe asks "/health/live"
    Then the answer is 200
    And the answer has "/data/attributes/status" "pass"
