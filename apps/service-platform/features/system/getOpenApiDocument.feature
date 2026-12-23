Feature: OpenAPI document of the API
  `GET /.well-known/fundus-openapi/v1` publishes the OpenAPI document of
  version 1, from which the gateway learns which operations are public and
  their path templates.

  @smoke @operation:getOpenApiDocument:200
  Scenario: The document is published on every host
    When I send GET "/.well-known/fundus-openapi/v1"
    Then the response status is 200
    And the response content type is "application/json"
    And the response header "Cache-Control" is "no-store"
    And the response value "/openapi" is "3.1.0"
    And the response value "/paths/~1.well-known~1fundus-openapi~1v1/get/x-fundus-protocol" is "fundus-openapi"
    And the response value "/paths/~1api~1platform~1v1~1version/get/x-fundus-permission" is "public"
    And the response matches the documented schema

  @operation:getOpenApiDocument:429
  Scenario: The gateway limits the requests per client
    Given I have used up my rate limit
    When I send GET "/.well-known/fundus-openapi/v1"
    Then the response status is 429
    And the response has the header "Retry-After"
    And the response is the error "rate_limited"
    And the response matches the documented schema
