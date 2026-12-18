Feature: Version endpoint
  `GET /api/platform/v1/version` names the running build and the API versions it serves.

  Background:
    Given the requests of the scenario go to the platform behind the gateway

  @operation:getVersion:200
  Scenario: The version names the build and the API versions
    When I send GET "/api/platform/v1/version"
    Then the response status is 200
    And the response content type is "application/vnd.api+json"
    And the response has the header "ETag"
    And the response body contains:
      """
      {
        "data": {
          "type": "versions",
          "id": "service-platform",
          "attributes": { "name": "service-platform", "apiVersions": ["v1"] }
        }
      }
      """
    And the response has the header "traceresponse"
    And the response matches the documented schema
