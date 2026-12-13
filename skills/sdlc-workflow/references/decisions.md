# Cadence and human-only decisions

| Mode | Cadence |
| --- | --- |
| Autonomous | After main Phase 1, continue Phase 2–5 and every milestone path without human waits unless the human-only test passes |
| Guided | Pause at requested gates |
| Pairing | Agree task groups when requested or repeated rework makes autonomy unsafe |

Modes change cadence, never authority or permissions.

Once mandatory orientation proof exists, the **human-only test** is the sole
post-handoff rule for deciding whether autonomous work must pause for the user.
It passes only when one of these is true:

- Continuing changes agreed VISION outcomes, scope, exclusions, binding
  constraints, or completion boundary.
- The next action irreversibly changes retained data.
- Production or deployment permission is required.
- Required credentials are unavailable through authorized means.
- External coordination requires the human's identity or authority.
- Policy requires human approval.
- The user explicitly reserved the stop or choice, including a real Wayfinder HITL decision.
- A transformational decision is both difficult to reverse and system-wide:
  its consequences span multiple domains or simultaneously change more than
  one of architectural ownership, public contracts, auth/security policy,
  schema semantics, runtime topology, or long-term external commitments.

Cost, size, novelty, disagreement, or uncertainty alone does not pass. After
main Phase 1, every other in-scope product or technical decision is delegated
to the coordinator; a dependency's preferred interaction alone
creates no human gate.
