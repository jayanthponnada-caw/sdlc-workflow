# Material Decision Routing

Reuse an exact current human decision when the selected dependency accepts prior
confirmation. Otherwise follow the routing below.

Exhaust repository evidence first. Ask the human only during initial main
Phase 0–1, or a bounded adoption Phase 0 missing mandatory orientation proof,
and only when dialogue is the cheapest decisive evidence.
Initial/adoption Phase 0 always completes
[orient.md](phases/0-orient.md)'s human grilling. Load
[grill-with-docs](../../grill-with-docs/SKILL.md) only for its design-tree
discussion.

After the main Phase 1 handoff, apply autonomous deliberation to each delegated in-scope
direct or dependency choice, including grilling, confirmation, prototype
reaction, and Wayfinder:

1. Give one agent the evidence and questioner role: state the smallest decision,
   why it matters, and recommendation-ordered options.
2. Give a different agent or subagent the answerer role with the same sources;
   require an evidence-cited recommendation.
3. For Wayfinder or grilling, give a third agent the challenger role. It returns
   `pass` or all remaining objections with evidence from VISION, PLAN, repository
   evidence, or approved constraints.
4. On `pass`, the coordinator adopts and records the answer. On objection,
   dispatch one final independent answerer with all objections, then adopt the
   authority-compatible answer with the strongest evidence; break a tie toward
   the simplest reversible option and record the assumption. If none is
   compatible, enter the correction or vision-breach rule. Disagreement alone
   never pauses the loop. Continue without a confirmation pause.

Keep delegated analysis explicitly attributed. A human-only decision or a
Wayfinder HITL ticket requires a real human response. Use research or AFK tasks
for delegated evidence gathering. Never impersonate the user.

Use Wayfinder when explicitly requested or when all three hold:

1. A material decision remains unresolved after evidence is exhausted.
2. Different answers change product behavior, scope, ownership, architecture,
   or milestone boundaries.
3. The fog exceeds one agent session and needs a shared map of multiple
   dependent decision tickets.

If only the first two hold, resolve directly. Defects, missing tests, doc/evidence
corrections, regressions, evidence-settleable disagreements and authorized
technical choices create no additional tickets.

## Wayfinder branch

Read Wayfinder and its [dependency overlay](dependency-overlays.md). Reuse the
bound SDLC root and existing GitHub map, or chart it once; let each ticket type select supporting skills
through [skill-routing.md](skill-routing.md). Preserve Wayfinder's map, claim,
frontier, ticket, resolution, and one-ticket-per-work-through-session gates.
After resolution integrate, claim the next frontier and invoke another Wayfinder
session in this SDLC run; ticket completion never stops the loop.

The ticket owns its answer; the milestone issue records its link, adopted effect
and transition. Close delegated tickets through the roles above.

**Gate:** every material decision required by the current proposal or design is
resolved or explicitly out of scope. Return adopted constraints and proof to
the owning phase without implementing the destination.
