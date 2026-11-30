Feature: Protected Resource Metadata
  RFC 9728 for every product path a manifest declares as an OAuth
  resource, so MCP clients find the authorization server. The document
  is the same whether or not the organization holds a license.

  Background:
    Given an organization "acme" with the owner "alice"

  Scenario: A declared resource names the tenant issuer
    When I send GET "/.well-known/oauth-protected-resource/api/notes/mcp" to tenant "acme"
    Then the response status is 200
    And the response value "/resource" is "http://{acme.slug}.platform.test/api/notes/mcp"
    And the response value "/authorization_servers" is "[\"http://{acme.slug}.platform.test/\"]"
    And the response value "/bearer_methods_supported" is "[\"header\"]"
    And the response value "/resource_name" is "Notes"
    And the response header "Cache-Control" is "public, max-age=1"
    And the response matches the documented schema

  Scenario Outline: A path no manifest declares is not found
    When I send GET "/.well-known/oauth-protected-resource/<path>" to tenant "acme"
    Then the response status is 404

    Examples:
      | path              |
      | api/notes/other   |
      | api/notes/mcp/sub |
      | api/wiki/mcp      |
