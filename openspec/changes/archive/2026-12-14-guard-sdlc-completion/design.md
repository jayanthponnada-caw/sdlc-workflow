# Design

## Context

The installed T3 runner copies a standalone checker. Both the runner and the starting chat consume its JSON snapshot. The host alone can verify its active native goal and the original chat holds publishing permission.

## Goals / Non-Goals

Use one offline decision for both drivers. Preserve the snapshot transport, existing permission model and historical records. Avoid extra services, workflow versions, host access from Node and checks based on guesses about prose.

## Decisions

- At autonomous handoff, compare the saved prompt with the live host result and record a typed, prompt-bound receipt. Distinguish native activation, explicit T3 ownership and a genuinely unavailable host. Reconcile mismatches instead of replacing live work.
- Evaluate dated main receipts in log order, separate from milestone gates and process notes. Require an actual report outcome. Private records survive deletion of disposable HTML. Preserve valid historical evidence on adoption and surface missing proof without recreating historical reports.
- Tie the main verification pass to the effective policy, explicit acceptance verdict and current ledger proof. Retain superseded evidence as history. No automatic scope reduction.
- Require Phase 5 to follow the latest valid verification. Match its exact revision to clean HEAD and the approved local tracking ref. A refusal stops publication and retries until new authority arrives. The coordinator confirms the real push and approval. A failed preflight makes an attempted completion blocked and preserves the declared state for diagnosis.
- Keep publication outside the checker. If permission is pending, the live record, checklist and driver remain open.

## Risks / Trade-offs

Local tracking refs can be stale. The host and coordinator must confirm real-world effects, authorization and measured thresholds. Mechanical checks detect inconsistent or missing records, not deception. A later checkout change can require reconciliation before reusing the result.
