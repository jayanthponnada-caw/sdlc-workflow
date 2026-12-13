# <Session name> — delegation

Coordinator-owned projection. Results live in the primary issue Log.

## Live helpers

| ID | Task and gate | Model and effort | Exclusive writes | Brief | Started |
| --- | --- | --- | --- | --- | --- |

Add a row at dispatch and remove it at handoff integration; no history here. No
rows remain at `State: complete`.

## Skill map

| Skill | Where | How (playbook, level, order) | Runs it | Source | Result |
| --- | --- | --- | --- | --- | --- |

Create at the Phase 0 gate. Refresh at each main phase change and whenever a
register entry adds or removes a skill. One row per required route for the
remaining phases, selected conditional route and human-requested skill. Source is
a skill-routing row or an SP-ID; Result points to a `Route:` Log line. Forecast
rows never change routing: selection still evaluates only the current row.
