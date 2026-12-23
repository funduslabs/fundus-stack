Feature: Traces and request metrics
  Every request runs in an OpenTelemetry span named after its operation. The span continues the caller's W3C trace context, its
  ids are the request's `traceresponse`, and products behind the proxy get
  it as their parent. Spans and metrics go to the OTLP collector configured
  in `fundus.config.yaml`. Request counts, durations and server errors per
  route are on the Prometheus endpoint, a port of its own that neither
  the service's routes nor the proxy serve. The route is the path template
  of the OpenAPI document, never the path of the request with its ids.

  @smoke
  Scenario: The caller's trace is continued in a span named after the operation
    Given the requests of the scenario go to the platform behind the gateway
    And the request header "traceparent" is "00-000000000000000000000000{scenario}-b7ad6b7169203331-01"
    When I send GET "/api/platform/v1/version"
    Then the response status is 200
    And the OTLP collector receives the span "getVersion" of the response's trace with the parent "b7ad6b7169203331"
    And the OTLP collector receives the metric "http.server.request.duration" of the route "/api/platform/v1/version"

  Scenario: A request without trace context starts a new trace
    Given the requests of the scenario go to the platform behind the gateway
    When I send GET "/api/platform/v1/health/live"
    Then the OTLP collector receives the span "getLiveness" of the response's trace with the parent ""

  Scenario: Products get the request span as the parent of their own
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And the request header "traceparent" is "00-000000000000000000000000{scenario}-b7ad6b7169203331-01"
    When "alice" sends GET "/api/notes/traced" to tenant "acme"
    Then the response status is 200
    And the stub product received GET "/notes/traced" with a valid platform JWT
    And the stub product request header "traceparent" is the response header "traceresponse"
    And the OTLP collector receives the span "GET" of the response's trace with the parent "b7ad6b7169203331"

  Scenario: Requests are counted per route on the Prometheus endpoint
    Given the requests of the scenario go to the platform behind the gateway
    And I remember the Prometheus metric "http_server_request_duration_count" with the labels "http_route=/api/platform/v1/version,http_request_method=GET,http_response_status_code=200" as "before"
    When I send GET "/api/platform/v1/version"
    And I send GET "/api/platform/v1/version"
    Then the Prometheus metric "http_server_request_duration_count" with the labels "http_route=/api/platform/v1/version,http_request_method=GET,http_response_status_code=200" grew by 2 since "before"

  Scenario: Requests are counted under the route template, without the ids of the path
    Given an organization "acme" with the owner "alice"
    And I remember the Prometheus metric "http_server_request_duration_count" with the labels "http_route=/api/platform/v1/webhook-subscriptions/{id},http_request_method=GET,http_response_status_code=404" as "before"
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions/01900000-000f-7756-8e6b-6e6f776e0248" to tenant "acme"
    Then the response status is 404
    And the Prometheus metric "http_server_request_duration_count" with the labels "http_route=/api/platform/v1/webhook-subscriptions/{id},http_request_method=GET,http_response_status_code=404" grew by 1 since "before"
    And the Prometheus endpoint shows no "01900000-000f-7756-8e6b-6e6f776e0248"

  Scenario: Server errors are counted with their error type
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And I remember the gateway's Prometheus metric "http_server_request_duration_count" of its public port with the labels "http_request_method=GET,http_response_status_code=502,error_type=502" as "before"
    When "alice" sends GET "/api/notes/broken" to tenant "acme"
    Then the response status is 502
    And the gateway's Prometheus metric "http_server_request_duration_count" of its public port with the labels "http_request_method=GET,http_response_status_code=502,error_type=502" grew by 1 since "before"

  Scenario: The Prometheus endpoint is not served on the service port
    Given the requests of the scenario go to the platform behind the gateway
    When I send GET "/metrics"
    Then the response status is 404
