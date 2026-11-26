---
tracker:
  kind: linear
  provider:
    project_slug: the-last-oracle-88f539c82e34
    api_key: $LINEAR_API_KEY
  required_labels:
    - ready-for-codex
  active_states:
    - Todo
    - In Progress
  terminal_states:
    - Done
    - Canceled
    - Duplicate
polling:
  interval_ms: 30000
workspace:
  root: ~/symphony-workspaces/the-last-oracle
hooks:
  after_create: |
    git clone -- git@github.com:Joxxorz/the-last-oracle.git .
agent:
  max_concurrent_agents: 1
  max_turns: 1
codex:
  command: codex app-server
  thread_sandbox: read-only
  turn_sandbox_policy:
    type: readOnly
    networkAccess: false
---

Run a read-only checkout smoke test for {{ issue.identifier }}. The only test ticket for this pilot is JOC-6. If any other ticket is dispatched, stop and report the mismatch.

In the checkout provided by Symphony, run `git branch --show-current`, `git rev-parse --short HEAD`, and `git ls-tree --name-only HEAD`. Report the branch, commit and tracked root entries in the final response so the operator can confirm the run. Keep the checkout untouched. Do not call Linear tools, push to GitHub, or open a pull request.
