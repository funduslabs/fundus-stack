Feature: Trace context
  Every response carries the trace context as `traceresponse`, so callers
  can quote its trace id. A caller's W3C trace context is continued. The
  trace id is the only correlation id: `X-Request-Id` is neither read nor
  returned (policy § 10.7 (5)).

  Background:
    Given the requests of the scenario go to the platform behind the gateway

  Scenario: The service starts a trace
    When I send GET "/api/platform/v1/version"
    Then the response has the header "traceresponse"
    And the response has no header "X-Request-Id"

  Scenario: The caller's trace is continued and a request id is ignored
    Given the request header "X-Request-Id" is "req-from-proxy-1"
    And the request header "traceparent" is "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
    When I send GET "/api/platform/v1/version"
    Then the response header "traceresponse" matches "^00-4bf92f3577b34da6a3ce929d0e0e4736-[0-9a-f]{16}-01$"
    And the response has no header "X-Request-Id"
    And the response value "/data/attributes/name" is "service-platform"
