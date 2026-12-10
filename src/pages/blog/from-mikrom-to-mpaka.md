---
layout: ../../layouts/BlogLayout.astro
title: "From Mikrom to mPaka: A New Boundary for Running Code"
description: "How the infrastructure work behind Mikrom evolved into mPaka, a control plane for isolated code execution built around durable records and an explicit executor boundary."
tags: ["rust", "microVM", "sandboxing", "architecture", "execution"]
time: 6
featured: true
timestamp: 2026-12-10T09:00:00+01:00
filename: from-mikrom-to-mpaka
---

Mikrom began as a platform-as-a-service: a way to build, deploy, and operate applications on infrastructure designed around Rust and microVMs. As the project grew, one problem became increasingly interesting on its own: how should a product run code it cannot trust without making its own application the place that code runs?

That question led to **mPaka**. It is a new product and a narrower direction, built from the systems experience behind Mikrom. The focus is now an API-first control plane for isolated code execution: accept a request, keep a durable record of it, coordinate its lifecycle, and hand execution to a separate runtime through an explicit boundary.

## The lesson from building a platform

Mikrom brought together the pieces needed to operate applications: a control plane, scheduler, host agents, networking, ingress, image building, and microVM infrastructure. Building those pieces made the operational questions concrete. Work has to survive process restarts. A scheduler and a host need to agree about ownership. Cancellation, timeouts, retries, and host failures need visible outcomes.

Those questions matter even more when the workload is untrusted code. Starting a process from an API handler may look simple, but it puts the submitted program beside application credentials and request-serving infrastructure. A sandbox cannot be an afterthought attached to that design; the system needs a clear separation between accepting work and running it.

## A smaller, more focused product

mPaka takes that boundary as its starting point. The API validates a request and records an execution in PostgreSQL. A scheduler assigns it, a host agent claims the assignment, and an executor receives the work across a versioned protocol. Leases, fencing, and explicit lifecycle states make it possible to reason about stale workers, cancellation, and recovery rather than treating them as incidental implementation details.

The boundary also lets the control plane and runtime evolve independently. The API can provide a stable workflow for submitting, inspecting, and cancelling executions while the executor is developed and evaluated against the workload's security requirements.

## Honest about what runs today

The current beta deliberately does not claim to be a production sandbox. Its default executor reports `mock_no_code_execution`: it exercises the control-plane workflow without running submitted source. That distinction is important. A durable execution record and a clean architecture do not, on their own, prove that a runtime safely isolates hostile code.

Real execution belongs in a separate privilege boundary, never in the API or worker process. Before a Firecracker-backed executor can be trusted with untrusted workloads, it needs evidence for isolation, resource limits, networking, cleanup, and failure recovery. mPaka treats that evidence as an admission requirement, not a feature label.

## What changed—and what carried forward

The name and product scope changed; the interest in operating real systems did not. Mikrom was about a complete application platform. mPaka concentrates on the execution workflow and the boundary around untrusted work. Its Rust services, scheduler and agent model, microVM experience, and attention to durable state carry forward into a project with a different, more specific purpose.

The original Mikrom work remains part of that history. mPaka is the commercial name for the project, while RustBox remains its internal repository and technical namespace. The [mPaka project page](/projects/mpaka) describes the current architecture and its limits, and the [introduction to mPaka](https://mpaka.dev/blog/introducing-mpaka/) explains the product direction.

The evolution is less about replacing one platform with another than finding the sharper problem inside the work: giving applications a place to send code they should not run themselves, with an execution record and a boundary operators can inspect.
