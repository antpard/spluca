---
layout: ../../layouts/ProjectLayout.astro
title: mPaka
description: A code-execution platform with a durable Rust control plane, Firecracker-based Python runtime, and API, SDK, CLI, and MCP interfaces.
tags: ["Rust", "Axum", "PostgreSQL", "Firecracker", "Python", "Node.js", "MCP", "SvelteKit"]
liveUrl: https://mpaka.dev
githubUrl:
featured: true
timestamp: "2026-12-18"
filename: mpaka
---

mPaka is a code-execution platform for applications and AI agents that need to submit programs to a separate execution service. Its Rust control plane accepts jobs through an HTTP API, stores their state in PostgreSQL, and coordinates scheduling and execution across independent services. RustBox is the name of the source repository and its internal components; mPaka is the public product.

The system is designed around a clear boundary: the API and host agent do not run submitted code as local processes. Jobs are dispatched to a separate executor, which can run them in Firecracker microVMs. Durable execution records, explicit lifecycle transitions, leases, fencing, and bounded request and result contracts make failures and retries observable instead of relying on in-memory state.

## Product and architecture

The repository brings together the platform and its user-facing tools:

- A Rust API, PostgreSQL-backed control plane, scheduler, host agent, and separate executor service.
- Python execution, with opt-in JavaScript and TypeScript support through Node.js 24. Node jobs use a single source file; dependency environments are a separate opt-in capability.
- Reusable, pinned Python and Node dependency environments, built through an isolated Builder workflow and content-addressed artifacts.
- A web dashboard for accounts, API keys, executions, and usage, alongside a command-line client, Python and TypeScript SDKs, and an MCP server for agent integrations.
- Public product and developer documentation at [mpaka.dev](https://mpaka.dev).

The execution lifecycle is recorded in PostgreSQL: submission and admission, placement, host assignment, lease acquisition, execution, and a terminal result. Idempotency keys protect submission retries. Lease tokens and fencing prevent an expired worker from overwriting a newer attempt, while durable cancellation requests let the owning agent coordinate shutdown with the executor.

## Isolation and operational status

The Firecracker executor is a separate privilege boundary. Its design uses ephemeral microVMs, pinned guest artifacts, bounded inputs and outputs, and no guest network by default. Runtime and dependency-building features are independently configured; code in the repository does not mean a feature is deployed or enabled on the hosted service.

As of December 2026, mPaka is a single-host private beta and beta admission is closed. The production topology migration and the remaining end-to-end and operational acceptance gates have not been completed. The project is not a hardened multi-tenant sandbox and has not had an independent security review. These constraints shape the product claims: the architecture and implementation can be examined, but this page does not claim general availability or security certification.

## Engineering challenge

Running untrusted programs involves more than starting a sandbox. Systems must handle duplicate submissions, hosts disappearing mid-job, delayed cancellation, resource contention, stale workers, and incomplete results. If those cases are implicit, the control plane can report success or retry work without knowing what actually happened.

mPaka makes those boundaries explicit. The domain model defines validation, resource limits, and lifecycle rules; application services coordinate persistence and scheduling; and the executor protocol isolates runtime concerns behind a versioned contract. Production-oriented Firecracker support is kept separate from the safe mock used in local development and CI. The mock explicitly reports that it did not execute submitted code.

## What this project demonstrates

mPaka brings distributed systems concerns—durability, retries, resource accounting, cancellation, recovery, and process isolation—into a product workflow that also includes a dashboard and interfaces for developers and AI agents. Its operational documentation records which capabilities are implemented, which are opt-in, and what evidence is still required before they can be enabled safely.

This work connects to [cloud architecture and infrastructure](/services/cloud-architecture) and [backend development in Ruby, Go, and Rust](/services/backend-development): dependable services depend on clear ownership, observable state, and carefully tested failure boundaries.

For the product's role in agent workflows, see [The Best Use Cases for RustBox in Agentic AI Systems](/blog/rustbox-agentic-ai-use-cases). If your platform needs a controlled boundary for running submitted code, [contact me to discuss the architecture](/contact).
