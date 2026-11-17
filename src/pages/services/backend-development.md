---
layout: ../../layouts/ServiceLayout.astro
title: "Backend Development — Ruby, Go & Rust"
description: "Backend development for international teams using Ruby on Rails, Go, and Rust. Improve APIs and services while keeping delivery, operations, and performance in view."
tags: ["Ruby", "Go", "Rust", "Backend", "APIs", "Microservices"]
featured: true
timestamp: "2026-04-05"
filename: "backend-development"
---

## Overview

I work with international teams on slow delivery, unreliable integrations, or difficult-to-change services. The approach depends on the constraints: Ruby can help with fast iteration, Go with straightforward concurrent services, and Rust with systems-level control where it is useful.

## Ruby

**Often a good fit for:** Rapid prototyping, CRUD applications, startups, and teams that value developer happiness.

- **Ruby on Rails** — Full-stack web applications with convention over configuration
- **API development** — RESTful and GraphQL APIs with Grape or Rails API
- **Background processing** — Sidekiq, Resque, and custom job queues
- **Testing** — RSpec, Minitest, and comprehensive CI pipelines
- **Legacy modernization** — Refactoring and upgrading existing Rails applications

## Go

**Often a good fit for:** High-throughput microservices, cloud-native tools, and concurrent systems.

- **Microservices** — Lightweight, fast-starting services with Gin, Chi, or net/http
- **gRPC & Protocol Buffers** — Efficient service-to-service communication
- **CLI tools** — Cross-platform command-line utilities
- **Cloud infrastructure** — Kubernetes operators, custom controllers, and cloud SDKs
- **Performance** — Low-latency, high-concurrency systems with minimal memory footprint

## Rust

**Often a good fit for:** Systems programming, performance-critical paths, and safety-first applications.

- **Web services** — Axum and Actix Web for asynchronous HTTP servers
- **Async runtimes** — Tokio-based concurrent systems
- **Embedded & edge** — Resource-constrained environments and WebAssembly
- **Safety-critical code** — Memory safety without garbage collection
- **FFI & bindings** — Integrating Rust performance into existing codebases

## How I Work

1. **Requirements analysis** — Understand the problem domain and constraints
2. **Technology selection** — Choose a language and framework that fit the use case
3. **Architecture design** — Define service boundaries, data models, and APIs
4. **Iterative development** — Ship working software early and often
5. **Testing & observability** — Comprehensive test coverage, logging, metrics, and tracing
6. **Documentation & handoff** — Clear docs, runbooks, and knowledge transfer

## Technologies

| Category | Tools |
|---|---|
| **Ruby** | Rails, Sinatra, Sidekiq, RSpec, PostgreSQL, Redis |
| **Go** | Gin, Chi, gRPC, Cobra, testify, Docker, Kubernetes |
| **Rust** | Axum, Tokio, tonic, serde, tokio-postgres, sqlx |
| **Common** | PostgreSQL, Redis, Docker, CI/CD, Git, Linux |

## Related reading

- [Building a REST API with Axum and Tokio](/blog/getting-started-with-axum-and-tokio) — asynchronous Rust services in practice.
- [Rust vs Go for Infrastructure Backends](/blog/rust-vs-go-for-infrastructure-backends) — how I choose between the two.
- [gRPC and Protocol Buffers for Backend Services](/blog/understanding-grpc-and-protocol-buffers) — typed service-to-service contracts.
- [mPaka](/projects/mpaka) — a Rust control plane built around durable execution records.
