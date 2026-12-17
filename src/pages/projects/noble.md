---
layout: ../../layouts/ProjectLayout.astro
title: Noble
description: An online wine shop built with Ruby on Rails, serving customers worldwide with a curated catalog, customer accounts, and Stripe-hosted checkout.
tags: ["Ruby", "Rails", "PostgreSQL", "Stripe", "E-commerce"]
liveUrl: https://noble.spluca.org/
githubUrl:
featured: true
timestamp: "2026-09-23"
filename: noble
---

Noble is an online wine shop for customers around the world. It brings a curated wine catalog, customer accounts, a session-backed shopping cart, and a complete checkout flow together in a Rails application.

## Shopping and checkout

Customers can browse the catalog, add wines to their cart, and check out using Stripe-hosted payment pages. Card details stay with Stripe; Noble confirms payment from signed webhooks before an order can move to fulfilment. Stock is reserved during checkout and restored when a payment session expires, so an abandoned checkout does not leave inventory unavailable.

The application also includes authenticated order history, an admin workflow for managing orders, and a public journal with an editorial interface for creating and scheduling stories.

## Engineering focus

Noble is built with Ruby on Rails and PostgreSQL. The purchase flow treats payment, stock, and fulfilment as separate states, with webhook handling designed to tolerate event retries without creating duplicate orders or applying inventory changes twice. Stripe-hosted checkout keeps sensitive card data outside the application.

The project includes a Docker-based local development setup, automated Rails checks, browser-based purchase-flow coverage, and a production deployment configuration using Kamal. Production readiness still depends on completing deployment-specific work such as configuring live Stripe credentials, delivery pricing, tax and invoicing, backups, and monitoring.
