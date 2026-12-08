# combobox-state

The state logic of a search box with a drop-down list, kept apart from any UI. Plain ES modules, no dependencies, Node 18 or later.

- Run the tests with `npm test` (Node's built-in test runner).
- Tests live in `test/`, one file per module, named `<module>.test.js`.
- SPEC.md is the contract. Where SPEC.md says "no change", the reducer returns the very same state object.
- State is never changed in place: every change makes a new object, and arrays in it are new arrays.
