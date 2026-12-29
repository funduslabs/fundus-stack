Feature: A product refuses features that are off in demos
  The sample product "notes" declares `import_files` in the `demoFeatures` of
  its manifest and asks for it with `createRequireFeature` in `POST /imports`,
  after its permission check. These calls reach the API without any interface.

  Background:
    Given the product "notes" is enabled for the organization "acme"
    And "alice" is a user of "acme"
    And "alice" holds the permission "notes.use"
    And "alice" holds the permission "notes.manage"

  Scenario: A tenant that is no demo has every feature
    When "alice" calls POST "/imports" on "notes"
    Then the response status is 201
    When "alice" calls POST "/notebooks" on "notes"
    Then the response status is 201

  Scenario: A demo has every feature but the declared one
    Given the organization "acme" is a demo
    When "alice" calls POST "/imports" on "notes"
    Then the response status is 403
    And the response value "/errors/0/code" is "feature_off_in_demo"
    When "alice" calls POST "/notebooks" on "notes"
    Then the response status is 201

  Scenario: The declared feature is refused while the platform does not say whether it is a demo
    Given the platform does not say whether the organization "acme" is a demo
    When "alice" calls POST "/imports" on "notes"
    Then the response status is 503
    And the response value "/errors/0/code" is "demo_mode_unknown"
    When "alice" calls POST "/notebooks" on "notes"
    Then the response status is 201

  Scenario: Whoever may not use the feature learns nothing about the demo
    Given "bob" is a user of "acme"
    And "bob" holds the permission "notes.use"
    And the organization "acme" is a demo
    When "bob" calls POST "/imports" on "notes"
    Then the response status is 403
    And the response value "/errors/0/code" is "permission_missing"

  Scenario: Only the tenant of the caller decides, not another one or the request
    Given the product "notes" is enabled for the organization "globex"
    And "gina" is a user of "globex"
    And "gina" holds the permission "notes.use"
    And "gina" holds the permission "notes.manage"
    And the organization "acme" is a demo
    When "gina" calls POST "/imports?tenantId={acme}" on "notes"
    Then the response status is 201
    When "alice" calls POST "/imports?tenantId={globex}&isActive=false" on "notes"
    Then the response status is 403
    And the response value "/errors/0/code" is "feature_off_in_demo"

  Scenario Outline: The platform says how long ago a demo was handed over and how many people it has had
    Given the organization "acme" is a demo that was handed over <days> days ago and has had <people> people
    When the product calls GET "/api/platform/v1/organization/demo-mode" on the platform for "acme"
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "true"
    And the response has the value "/data/attributes/handedOverAt"
    And the response value "/data/attributes/peopleCount" is "<people>"
    When "alice" calls POST "/imports" on "notes"
    Then the response status is 403

    Examples:
      | days | people |
      | 28   | 10     |
      | 29   | 11     |

  Scenario: The platform does not know the hand-over and the people of a demo, and says nothing about them elsewhere
    Given the organization "acme" is a demo
    When the product calls GET "/api/platform/v1/organization/demo-mode" on the platform for "acme"
    Then the response status is 200
    And the response has no value "/data/attributes/handedOverAt"
    And the response has no value "/data/attributes/peopleCount"

  Scenario: The platform names the features that are off
    When the product calls GET "/api/platform/v1/organization/demo-mode" on the platform with the JWT of "alice"
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "false"
    And the response has no value "/data/attributes/offFeatures/0"
    Given the organization "acme" is a demo
    When the product calls GET "/api/platform/v1/organization/demo-mode" on the platform for "acme"
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "true"
    And the response value "/data/attributes/offFeatures/0" is "notes.import_files"
