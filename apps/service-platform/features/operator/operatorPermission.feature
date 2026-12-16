Feature: Operators are configuration, and their permission is a relationship in SpiceDB
  Every address of `platform.operators` is an `operator` that is a `member` of
  the one object `installation:installation` in SpiceDB, which gives it the
  permission `operator` (policy 09 § 9.8 (6)). At every start the service
  brings SpiceDB in line with the configuration: it writes the operators that
  are new and removes the others. An address that is no longer listed loses
  its sessions, its authenticator app and its recovery codes; when it is
  added again it enrols a new app.

  Scenario: A configured operator holds the permission operator
    Given "olga" is signed in as an operator
    Then SpiceDB has the relationship "installation:installation#member@operator:{olga.operatorId}"
    When "olga" sends GET "/api/platform/v1/tenants"
    Then the response status is 200

  @replica
  Scenario: A replica that starts without an address ends its sessions and erases its credentials
    Given "olga" is signed in as an operator
    And the operator "olga" has an open session, an authenticator app and recovery codes
    When a replica starts without the operator "olga"
    Then every replica becomes ready
    And SpiceDB has no relationship "installation:installation#member@operator:{olga.operatorId}"
    And the operator "olga" has no open session, no authenticator app and no recovery code
    When "olga" sends GET "/api/platform/v1/tenants"
    Then the response status is 401

  @replica
  Scenario: An address that is added again enrols a new authenticator app
    Given "olga" is signed in as an operator
    When a replica starts without the operator "olga"
    Then every replica becomes ready
    When a replica starts with every operator
    Then every replica becomes ready
    And SpiceDB has the relationship "installation:installation#member@operator:{olga.operatorId}"
    Given "olga" signs in as an operator again and enrols a new authenticator app
    When "olga" sends GET "/api/platform/v1/tenants"
    Then the response status is 200

  @replica
  Scenario: Replicas that start together with another operator list leave one consistent state
    Given "olga" is signed in as an operator
    And "otto" is signed in as an operator
    When a replica starts without the operator "olga"
    And a replica starts without the operator "olga"
    Then every replica becomes ready
    And SpiceDB has no relationship "installation:installation#member@operator:{olga.operatorId}"
    And SpiceDB has the relationship "installation:installation#member@operator:{otto.operatorId}"
    And the operator "olga" has no open session, no authenticator app and no recovery code
    And the operator "otto" has an open session, an authenticator app and recovery codes
