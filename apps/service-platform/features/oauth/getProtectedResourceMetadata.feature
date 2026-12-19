Feature: Protected Resource Metadata
  RFC 9728 for every product path a manifest declares as an OAuth
  resource, so MCP clients find the authorization server. A declared
  path with a `{parameter}` segment (the stub's `/mcp/{virtualServer}`)
  is one resource per value, and `resource` is exactly the URL the client
  calls (RFC 9728 §3.3). The document is the same whether or not the
  product is enabled for the organization.

  Background:
    Given an organization "acme" with the owner "alice"

  @operation:getProtectedResourceMetadata:200
  Scenario: A declared resource names the tenant issuer
    When I send GET "/.well-known/oauth-protected-resource/api/notes/mcp" to tenant "acme"
    Then the response status is 200
    And the response value "/resource" is "http://{acme.host}/api/notes/mcp"
    And the response value "/authorization_servers" is "[\"http://{acme.host}/\"]"
    And the response value "/bearer_methods_supported" is "[\"header\"]"
    And the response value "/resource_name" is "Notes"
    And the response header "Cache-Control" is "public, max-age=1"
    And the response matches the documented schema

  @operation:getProtectedResourceMetadata:200
  Scenario Outline: A templated resource names exactly the called URL (<path>)
    When I send GET "/.well-known/oauth-protected-resource/<path>" to tenant "acme"
    Then the response status is 200
    And the response value "/resource" is "http://{acme.host}/<path>"
    And the response value "/authorization_servers" is "[\"http://{acme.host}/\"]"
    And the response value "/resource_name" is "Notes"
    And the response matches the documented schema

    Examples:
      | path                        |
      | api/notes/mcp/sales         |
      | api/notes/mcp/Support_v2.1  |

  @operation:getProtectedResourceMetadata:404
  Scenario Outline: A path no manifest declares is not found
    When I send GET "/.well-known/oauth-protected-resource/<path>" to tenant "acme"
    Then the response status is 404

    Examples:
      | path              |
      | api/notes/other           |
      | api/notes/mcp/sales/tools |
      | api/notes/mcp/.hidden     |
      | api/notes/mcp/a%20b       |
      | api/wiki/mcp              |

  @operation:getProtectedResourceMetadata:429
  Scenario: The gateway limits the requests per client
    Given I have used up my rate limit
    When I send GET "/.well-known/oauth-protected-resource/api/notes/mcp" to tenant "acme"
    Then the response status is 429
    And the response has the header "Retry-After"
    And the response is the error "rate_limited"
    And the response matches the documented schema
