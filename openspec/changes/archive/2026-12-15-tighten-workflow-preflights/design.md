# Design

## Context

The checker reads both historical receipts and paths to live records.

## Goals / Non-Goals

Make path syntax portable. Keep session identity, permissions and verification policy unchanged.

## Decisions

Use Node's path predicates for both syntax checks. Keep local resolution for binding. Preserve the existing record grammar and show correct forms at the point of failure. Put each operating rule in its existing reference or template.

## Risks / Trade-offs

A valid path cannot prove a launch. The coordinator owns the launch and its receipt. A recorded disposition cannot waive a staged finding.
