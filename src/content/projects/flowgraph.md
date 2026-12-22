---
title: FlowGraph
tagline: A concurrent task scheduler in C++20 that uses a thread pool to run tasks with dependencies (a DAG).
problem: Running tasks with dependencies in parallel is easy to get wrong — cycles can deadlock the pool.
status: finished
order: 3
flagship: false
stack:
  - C++20
  - Thread pool
  - DAG
  - std::future
  - std::promise
  - Atomics
repo: https://github.com/Valton13/Thread_worker_conc
---
