# session-completion Specification

## Purpose

Keep agents and users aligned on the earliest unmet workflow requirement.

## Requirements

### Requirement: Confirm the autonomous handoff

A session SHALL require a saved objective and a matching driver receipt before autonomous Phase 2. The coordinator SHALL verify the active native objective on the host when supported. Only genuine host unavailability permits the documented file fallback.

#### Scenario: The prompt alone exists

- **WHEN** a goal-mode coordinator saves a prompt without confirming activation
- **THEN** the checker reports the missing handoff and the coordinator stays at the boundary

#### Scenario: Explicit T3 workflow

- **WHEN** the bound workflow supplies the saved prompt and a matching run receipt
- **THEN** the checker accepts the handoff without a native goal

### Requirement: Verify outcomes before advancing

The workflow SHALL require the latest applicable main gate receipts, including report launch outcomes, and check that verification used the chosen mode and current passing evidence. Process notes and command success alone SHALL NOT waive missing proof or a missed requirement.

#### Scenario: Successful measurement misses its target

- **WHEN** a command exits successfully but a required outcome remains unmet
- **THEN** verification stays open until the outcome is met or the user explicitly changes the requirement and it is reassessed

#### Scenario: A later correction invalidates a pass

- **WHEN** a main gate becomes unmet after an earlier pass
- **THEN** that pass no longer supports completion and a repaired verification requires a fresh subsequent closure receipt

### Requirement: Publish only supported completion

Both drivers SHALL use the same preflight result. Only a consistent closed session with a verified checkpoint at the authorized target may appear complete. Checking SHALL NOT modify records or perform remote operations.

#### Scenario: Local delivery with outstanding work

- **WHEN** the coordinator claims completion despite a finding, missing authorization, unpushed work or pending verification
- **THEN** the session command fails and the snapshot reports a recoverable non-complete state with the reason

#### Scenario: The clean checkout advances after approval

- **WHEN** the checkout and tracking branch both advance past the confirmed revision
- **THEN** the old receipt cannot certify the new revision

#### Scenario: All evidence holds

- **WHEN** the selected checks pass, the agreed checkpoint is confirmed and all six gates and records agree
- **THEN** the checker returns a ready, complete snapshot and both drivers may finish
