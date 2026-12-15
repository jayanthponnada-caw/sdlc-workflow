## ADDED Requirements

### Requirement: Preserve portable gate evidence

The checker SHALL accept POSIX and Windows absolute paths in the session tuple and report launch receipts on any host. It SHALL reject relative paths and retain local session identity checks.

#### Scenario: Reviewing a handoff

- **WHEN** a coordinator checks a valid local session with a report launched on another operating system
- **THEN** the other system's absolute report path satisfies the path check

#### Scenario: Relative evidence

- **WHEN** a tuple path or report path is relative
- **THEN** preflight reports the invalid field or receipt

### Requirement: Confirm the order of gate actions

The coordinator SHALL reread the gate and pass session preflight before announcing a phase change. Only the coordinator SHALL launch the report and record the observed result. Staged findings SHALL be resolved and their dispositions logged before commit.

#### Scenario: A helper renders a report

- **WHEN** a helper returns a report file
- **THEN** the gate stays open until the coordinator successfully launches it and records the receipt

#### Scenario: Decision tickets close

- **WHEN** all orientation tickets close
- **THEN** any required synthetic grilling, human confirmation and independent challenge still run in order before planning
