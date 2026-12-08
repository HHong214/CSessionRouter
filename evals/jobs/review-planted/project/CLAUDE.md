# file-helpers

Small helpers a web server uses to read user files and save settings. Plain ES modules, no dependencies, Node 18 or later.

- Run the tests with `npm test` (Node's built-in test runner).
- `readUserFile` must never read outside the base folder it is given: names come from users.
- Pages count from 1.
