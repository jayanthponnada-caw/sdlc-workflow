# Communicating progress

The starting agent owns the conversation through completion. In goal mode it
also coordinates delivery. In workflow mode it delegates execution to the sole
coordinator and relays progress, decisions and results in the original chat.
Helpers return evidence and blockers to their parent. Only the starting agent
asks the user, using the host's question tool when available, otherwise chat.

Honor required setup choices and explicit stops. For every other question apply
the [human-only test](decisions.md) first. Resolve routine choices from evidence
and proceed. Never infer permission from silence or a suggested default.

For delivery in either mode, keep one visible checklist in the starting chat.
Use the host's plan/task tool when available, otherwise a compact Markdown list.
Show **0 Orient · 1 Plan · 2 Review · 3 Deliver · 4 Verify · 5 Consolidate**.
Mark the current phase and name its active task or blocker. Update in place on
transitions, repairs and resume from verified receipts. Nest milestones under
Deliver. Mark completion only after closure. Setup-only requests need no checklist.

Follow the user's reporting preference. At a phase or milestone change combine
the outcome, proof or report link, deviations and next check in one short update.
Say what success means when starting work. Mention blockers and estimates only
when useful. Keep detailed receipts in the session. Claim a pass only when the
preflight and receipt agree.

Before a wait, explain what is settled, the decision that remains, why it matters
and what follows. Offer the smallest useful set of options in recommendation order.
For plan review, point to what to inspect and what acceptance changes. Record the
answer in the user's terms. A progress update never asks for approval.
