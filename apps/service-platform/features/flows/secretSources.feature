Feature: Secrets of a customer's system
  A folder of the secret store can be backed by a secret source. Its rights
  apply to everything the source holds below, it is read-only here, and
  services resolve its secrets like any other, by reference and only when
  bound. The platform keeps values in memory only, for a short time, and a
  while longer when the source cannot be reached.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the secret source holds "/kv/db/DB_PASSWORD" with the value "source-value" for "acme"
    And the secret source holds "/kv/API_KEY" with the value "source-value" for "acme"
    And the secret source holds "/kv/ZONE" with the value "source-value" for "acme"
    And "alice" registered the secret source "vault" in "acme"
    And "alice" opened the path "/kv" of the secret source "vault" as the folder "/vault" of "acme"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"

  @operation:createSecretFolder:201 @operation:createSecretFolder:409 @operation:createSecretFolder:422 @operation:createSecret:409
  Scenario: A folder backed by a source says so, and is read-only
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.vault}" to tenant "acme"
    Then the response value "/data/attributes/sourceName" is "The vault"
    And the response value "/data/attributes/sourcePath" is "/kv"
    And the response value "/data/relationships/source/data/id" is "{vault}"
    And the response matches the documented schema
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "db" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.vault}/secret-folders" to tenant "acme"
    Then the response status is 409
    And the response is the error "secret_folder_read_only"
    Given the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "MINE", "value": "x" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.vault}/secrets" to tenant "acme"
    Then the response status is 409
    And the response is the error "secret_folder_read_only"
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "other" }, "relationships": { "source": { "data": { "type": "secret-sources", "id": "01900000-0327-7756-8e6b-6e6f776e0000" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.root}/secret-folders" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/relationships/source/data/id"

  @operation:createSecretFolder:403
  Scenario: Managing a folder is not enough to open a source
    Given "alice" created the secret folder "/payments" in "acme"
    And "alice" gave the user "bob" the right "manage" on the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "all" }, "relationships": { "source": { "data": { "type": "secret-sources", "id": "{vault}" } } } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folders" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:listSecrets:200
  Scenario: A reference to a source is looked up by path and name
    When "alice" sends GET "/api/platform/v1/secrets?filter[path]=/vault/db&filter[name]=DB_PASSWORD,NOTHING" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes/reference" is "secret://vault/db/DB_PASSWORD"
    And the response value "/data/0/attributes/sourceName" is "The vault"
    And the response value "/data/0/relationships/folder/data/id" is "{folder.vault}"
    And the response has no value "/data/0/links"
    And the response has no value "/data/1"
    And the response does not contain "source-value"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/secrets?filter[path]=/vault" to tenant "acme"
    Then the response value "/data/0/attributes/name" is "API_KEY"
    And the response value "/data/1/attributes/name" is "ZONE"
    When "bob" sends GET "/api/platform/v1/secrets?filter[path]=/vault/db" to tenant "acme"
    Then the response status is 200
    And the response has no value "/data/0"
    Given "alice" gave the user "bob" the right "use" on the folder "/vault" of "acme"
    When "bob" sends GET "/api/platform/v1/secrets?filter[path]=/vault/db&filter[right]=use" to tenant "acme"
    Then the response value "/data/0/attributes/name" is "DB_PASSWORD"
    When "alice" sends GET "/api/platform/v1/secrets?filter[search]=DB_PASS" to tenant "acme"
    Then the response has no value "/data/0"

  @operation:listSecrets:400
  Scenario: A source answers for one path, and cannot be searched
    When "alice" sends GET "/api/platform/v1/secrets?filter[path]=/vault/db,/payments" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "filter[path]"
    When "alice" sends GET "/api/platform/v1/secrets?filter[path]=/vault/db&filter[search]=pass" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "filter[search]"

  @operation:listSecrets:503
  Scenario: Looked up, a source that is down is unavailable
    Given the secret source is unavailable
    When "alice" sends GET "/api/platform/v1/secrets?filter[path]=/vault/db" to tenant "acme"
    Then the response status is 503
    And the response is the error "secret_source_unavailable"
    And the response matches the documented schema

  @operation:listSecrets:502
  Scenario: Looked up, a source that refuses the platform has failed
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "{vault}", "attributes": { "url": "{sourceUrl}/unauthorized" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    When "alice" sends GET "/api/platform/v1/secrets?filter[path]=/vault/db" to tenant "acme"
    Then the response status is 502
    And the response is the error "secret_source_auth_failed"
    And the response matches the documented schema

  @operation:createSecretBinding:201 @operation:createSecretBinding:409 @operation:createSecretResolution:200
  Scenario: A service resolves a bound secret of a source, from memory while it is fresh
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://vault/db/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    And I remember the response value "/data/id" as "binding"
    And the response value "/data/relationships/secret/data" is "null"
    And the response value "/data/attributes/reference" is "secret://vault/db/DB_PASSWORD"
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://vault/db/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 409
    Given the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://vault/db/DB_PASSWORD" }, { "reference": "secret://vault/API_KEY" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response value "/meta/secret/0/value" is "source-value"
    And the response value "/meta/secret/1/error/code" is "secret_not_bound"
    And the response matches the documented schema
    Given the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://vault/db/DB_PASSWORD" } ] } } }
      """
    And "notes" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the secret source resolved "/kv/db/DB_PASSWORD" 1 time
    When the secret source holds "/kv/db/DB_PASSWORD" with the value "rotated-value" for "acme"
    And 1500 milliseconds pass
    Given the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://vault/db/DB_PASSWORD" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response value "/meta/secret/0/value" is "rotated-value"
    And no log of the installation contains "rotated-value"

  @operation:createSecretResolution:200
  Scenario: While the source is down the last value is used, but not for long
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://vault/db/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    And I remember the response value "/data/id" as "binding"
    And the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://vault/db/DB_PASSWORD" } ] } } }
      """
    And "notes" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    When the secret source is unavailable
    And 1500 milliseconds pass
    Given the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://vault/db/DB_PASSWORD" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response value "/meta/secret/0/value" is "source-value"
    When 6 seconds pass
    Given the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://vault/db/DB_PASSWORD" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response value "/meta/secret/0/error/code" is "secret_source_unavailable"
    And the response does not contain "source-value"

  @operation:createSecretResolution:200
  Scenario: A secret that is gone from the source is gone here too
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://vault/db/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    And I remember the response value "/data/id" as "binding"
    And the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://vault/db/DB_PASSWORD" } ] } } }
      """
    And "notes" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    When the secret source no longer holds "/kv/db/DB_PASSWORD" for "acme"
    And 1500 milliseconds pass
    Given the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://vault/db/DB_PASSWORD" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response value "/meta/secret/0/error/code" is "secret_not_found"
    And the response does not contain "source-value"
