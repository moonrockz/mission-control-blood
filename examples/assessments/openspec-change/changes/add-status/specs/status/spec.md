# Status Specification

## Purpose

Define deterministic workspace status reporting.

## ADDED Requirements

### Requirement: Show status

The system SHALL show the current workspace status.

#### Scenario: Basic status
- **WHEN** the maintainer runs `status`
- **THEN** the command prints the current workspace status

### Requirement: Hide status

The system SHALL hide internal diagnostic fields by default.

### Requirement: Refresh status

The system SHALL refresh cached status metadata when inputs change.

#### Scenario: First
- **WHEN** a file changes
- **THEN** the status updates

#### Scenario: Second
- **WHEN** a rule pack changes
- **THEN** the status updates

#### Scenario: Third
- **WHEN** a bundle is added
- **THEN** the status updates

#### Scenario: Fourth
- **WHEN** a bundle is removed
- **THEN** the status updates
