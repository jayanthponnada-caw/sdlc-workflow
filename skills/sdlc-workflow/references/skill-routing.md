# Progressive Skill Routing

Read the entry rules here, then use the [single-phase router](../SKILL.md#every-turn).
Consult only matching selectors, nested branches and global conditions. Bootstrap
checks installation without loading operational skills.

The coordinator selects dependencies from evidence; never ask the human to
name/load/invoke skills. Describe outcomes plainly; name skills only for useful
provenance, permission or troubleshooting. Relay only human-only conditions.

When a route is selected:

1. Resolve the named skill in the active installation. Read its entry rules
   and index, then only the section for this action and references it requires.
   For a single ordered procedure follow all required steps. Use headings to
   extract the selected branch of long files. A request for options gets a
   summary from this index first. Do not preload the forecast or other phases.
2. Apply only its matching
   [dependency overlay](dependency-overlays.md), when one exists.
3. Invoke it through the harness when available; otherwise execute its
   file-backed instructions directly. For a user-invoked dependency, require a recorded instruction naming
   the skill and gates or an explicit standing route here. These cover Wayfinder
   when selected, the Thermos pair at main Phase 4 and the Architecture route in
   [dependency-overlays.md](dependency-overlays.md#architecture-and-simplicity-review).
   Resolve/read the entrypoint and selected references; execute directly when
   the harness cannot load it. Never generalize that
   authorization to another skill, phase, or standalone invocation.
4. Preserve permissions, artifacts and proof unrelated to who answers; pass the
   resolved path and [decision-loop.md](decision-loop.md) precedence to helpers.

Do not reread an unchanged dependency in the same agent run. Compaction or
resume starts a new run. A missing readable
entrypoint blocks a required route; runtime routing never installs or repairs a
dependency.

Maintain the Skill map in `execution/DELEGATION.md` per its template.

## Selectors

- The **architecture condition** is a material change to structure, ownership,
  module interfaces, seams, or architecture. Outside the required Phase 2 and
  Phase 4 Architecture and Simplicity result, it selects a coordinator-run,
  noninteractive review using
  [`codebase-design`](../../codebase-design/SKILL.md). During those required
  results it expands the reviewed scope; it does not decide whether the route
  runs.
- The **prototype condition** is an unresolved logic/state-model or UI-appearance
  question for which throwaway code is the cheapest decisive evidence. UI
  questions use the mattpocock `prototype` skill together with the selected
  Impeccable playbook.
- A **domain-model change** introduces, reconciles, or changes a canonical term,
  glossary entry, or qualifying ADR. Consuming established vocabulary does not
  select it.
- An affected UI selects a named
  [Impeccable](../../impeccable/SKILL.md) playbook, never its menu. Run `shape`
  in Phase 0 for new screens, otherwise in Phase 0 or 1 for unresolved UI
  intent. Phase 1 records the Phase 3
  delivery playbook (`new-work` for a new or replacement surface); Phase 3 uses
  that recorded playbook. Reuse accepted shape evidence. Only Full main Phase 4
  selects `audit` and, for a viewable artifact needing design judgment, `critique`.
  Lite checks only the changed UI flow and its relevant failure states.
- Emil applies only to a concrete interaction, motion, or polish target.
- The **domain-skill condition** considers harness-exposed, repository-local,
  and user or personal skills, then selects the set of skills with the narrowest
  match whose description directly supports the current phase action. Select
  only for material correctness, speed or proof gains. Prefer specific
  stack/package/provider matches; break ties by repository ownership, without
  duplicates. Phase 2 or 4 requires explicit review or audit capability.

## Phase matrix

| Phase | Required now | Conditional now |
| --- | --- | --- |
| Bootstrap | Follow [init.md](init.md); no operational dependency | Failed repository-guidance gate → [`setup-matt-pocock-skills`](../../setup-matt-pocock-skills/SKILL.md) |
| Phase 0 | Phase reference; after any tickets, run requested synthetic grilling, confirm orientation with the human via [`grilling`](../../grilling/SKILL.md), then require an independent challenge pass | Multi-session dependent decisions or explicit map → [`wayfinder`](../../wayfinder/SKILL.md) on GitHub; External fact → [`research`](../../research/SKILL.md); domain-model change → [`domain-modeling`](../../domain-modeling/SKILL.md); prototype condition → [`prototype`](../../prototype/SKILL.md); evidence-exhausted material decision or map expansion → [decision routing](decision-loop.md); new screen or unresolved UI intent → Impeccable `shape`; concrete interaction target → [`emil-design-eng`](../../emil-design-eng/SKILL.md) |
| Phase 1 | [`engineering-principles`](../../engineering-principles/SKILL.md) Guide, [deep modules](deep-modules.md); [`ponytail`](../../ponytail/SKILL.md) ultra + [`ponytail-review`](../../ponytail-review/SKILL.md) on proposed scope | New delivery change → [`openspec-ff-change`](../../openspec-ff-change/SKILL.md); explicit proposal → [`openspec-propose`](../../openspec-propose/SKILL.md); incomplete artifacts → [`openspec-continue-change`](../../openspec-continue-change/SKILL.md); material module seam → [`codebase-design`](../../codebase-design/SKILL.md); domain-model change → domain-modeling; prototype condition → prototype; evidence-exhausted material decision → decision routing; unresolved affected UI intent → Impeccable `shape`; concrete interaction, motion, or polish target → Emil |
| Phase 2 | One reviewer dispatch under [the shared independence and escalation rule](phases/4-verify.md#main-loop), reporting distinct Standards and Spec plan axes; required [Architecture and Simplicity](dependency-overlays.md#architecture-and-simplicity-review) result; Engineering Principles Review, Ponytail ultra and Ponytail Review are Standards lenses | Domain-skill condition → selected reviewer; evidence-exhausted material decision blocker → decision routing |
| Phase 3 | [Lite only](verification.md#lite), [deep modules and flow tracing](deep-modules.md), Engineering Principles Guide; Ponytail ultra and post-group Ponytail Review; [`openspec-apply-change`](../../openspec-apply-change/SKILL.md) | Missing or incomplete planning artifacts → correction rule; test-first request or behavior best pinned by a failing test → [`tdd`](../../tdd/SKILL.md); affected UI delivery → recorded Impeccable playbook; concrete interaction, motion, or polish target → Emil; material planning discovery → correction rule |
| Milestone Phase 4 | Always [Lite](verification.md#lite). Trace affected flows and reuse targeted tests plus the static Architecture and Simplicity verdict | At milestone boundary use [openspec-verify-change](../../openspec-verify-change/SKILL.md) once for the active change. Child groups verify their task only |
| Main Lite Phase 4 | [Lite main verification](phases/4-verify.md#lite-main-verification) with static [Thermos](../../thermos/SKILL.md) pair, Standards, Spec, Architecture and Simplicity, Ponytail ultra and Ponytail Review. Reuse valid evidence | Required [code-review](../../code-review/SKILL.md) axes reuse the pair. Active correction → verify affected OpenSpec tasks. Only missing targeted functional checks, no broad audits or duplicate runs |
| Main Full Phase 4 | [Thermos](../../thermos/SKILL.md) pair plus one reviewer dispatch under [the shared independence and escalation rule](phases/4-verify.md#main-loop), reporting distinct final Standards and Spec axes; required [Architecture and Simplicity](dependency-overlays.md#architecture-and-simplicity-review) result; Engineering Principles Review, Ponytail ultra and Ponytail Review are Standards lenses | Non-trivial change or repository policy → [`code-review`](../../code-review/SKILL.md); active correction change → [`openspec-verify-change`](../../openspec-verify-change/SKILL.md); affected UI → Impeccable `audit`; viewable artifact needing visual-design judgment → Impeccable `critique`; changed interaction, motion, or polish target → Emil review; domain-skill condition → selected reviewer |
| Milestone or main Phase 5 | Bound active change → [`openspec-sync-specs`](../../openspec-sync-specs/SKILL.md), then [`openspec-archive-change`](../../openspec-archive-change/SKILL.md); no active change → reuse proof or validate affected specs by ID | A false gate returns through the correction rule |

Inside Phase 3 every route is [Lite](verification.md#lite), including repairs.
Selected subloop Phase 0–2 uses the matching main-phase row only when that gate
is fresh or invalidated; reuse existing orientation on inherited gates. Phase 1 creates or completes OpenSpec artifacts;
milestone Phase 3 applies the reviewed active change, milestone Phase 4 verifies
it, and Phase 5 alone syncs and archives it. Short names refer to linked routes
in this table. A selected
`code-review` supplies both main Phase 4 axes; it is not an additional pair and
does not replace the required Architecture and Simplicity result.

## Nested branches

| Selected route and condition | Additional route |
| --- | --- |
| [`grill-with-docs`](../../grill-with-docs/SKILL.md) or Wayfinder grilling | [`grilling`](../../grilling/SKILL.md) and domain-modeling |
| Wayfinder research ticket | research |
| Wayfinder prototype ticket matching the prototype condition | prototype |
| Wayfinder Notes name a skill | Resolve only that named installed skill |
| Architecture candidate enters grilling | grilling and domain-modeling |
| TDD reaches an unresolved test-facing interface | Read [`codebase-design`](../../codebase-design/SKILL.md) as vocabulary only; do not invoke its harness or session |

## Global conditions

For extra routes from recent sessions, read [retrospective](retrospective.md)
only when selecting an optional helper or proposing preferences. A mention in
a prior session is never an instruction or authorization.

| Condition | Route |
| --- | --- |
| Initial session worktree/environment preparation | Complete the conditional `--parallel` readiness gate in [init.md](init.md), then use [parallel-development](../../parallel-development/SKILL.md); subsequent work and subagents inherit the bound environment rather than repeating setup |
| Unexpected failure or regression | [`diagnosing-bugs`](../../diagnosing-bugs/SKILL.md) before editing; an expected TDD red result is excluded |
| Cross-task or agent transfer | [`handoff`](../../handoff/SKILL.md) |
| Domain-skill condition | Resolve and apply its selected current-phase capability with repository rules first |

If Wayfinder or review exposes missing tracker guidance, return to the Bootstrap
repository-guidance gate without starting another session.
