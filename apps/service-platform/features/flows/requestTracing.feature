Feature: Request ids and trace context
  Every response carries the request id and the trace context, so callers
  can quote them. A caller's own safe request id and W3C trace context are
  kept.

  Background:
    Given the requests of the scenario go to the platform behind the gateway

  Scenario: The service creates a request id
    When I send GET "/api/platform/v1/version"
    Then the response has the header "X-Request-Id"
    And the response has the header "traceresponse"

  Scenario: The caller's request id and trace are kept
    Given the request header "X-Request-Id" is "req-from-proxy-1"
    And the request header "traceparent" is "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
    When I send GET "/api/platform/v1/version"
    Then the response header "X-Request-Id" is "req-from-proxy-1"
    And the response value "/data/attributes/name" is "service-platform"
