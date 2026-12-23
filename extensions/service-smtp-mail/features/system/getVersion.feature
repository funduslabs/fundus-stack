Feature: Name and version of the running build (getVersion)

  @operation:getVersion:200
  Scenario: The service names its build
    Given the configuration "plain" of the service
    When a probe asks "/version"
    Then the answer is 200
    And the answer has "/data/attributes/name" "service-smtp-mail"
