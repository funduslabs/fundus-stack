Feature: A transaction does not wait for a connection for good
  The pool of the platform has `database.poolSize` connections. A transaction
  that gets none within `database.connectionWait` fails with `503`
  `database_unavailable` and is counted, so that work which takes a second
  connection while it holds one ends by itself instead of stopping the
  platform for everybody.

  Scenario: Transactions that wait for each other fail, and the pool serves again
    Given a pool of 2 connections for which a transaction waits 500 milliseconds
    When 2 transactions of that pool are open and each opens another one
    Then each of them fails with "database_unavailable" and none of the others runs
    And 2 waits for a connection were counted
    And a transaction of that pool runs

  Scenario: The count is on the Prometheus endpoint from the start
    Then the Prometheus endpoint shows "fundus_platform_database_connection_wait_exceeded_total"
