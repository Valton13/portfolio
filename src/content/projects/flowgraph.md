---
title: FlowGraph
tagline: A concurrent task scheduler in C++20 that uses a thread pool to run tasks with dependencies (a DAG).
problem: Running tasks with dependencies in parallel is easy to get wrong — cycles can deadlock the pool.
status: finished
order: 3
flagship: false
diagram: flowgraph
stack:
  - C++20
  - Thread pool
  - DAG
  - std::future
  - std::promise
  - Atomics
repo: https://github.com/Valton13/flowgraph
result:
  value: 140 ms
  label: for 50 tasks (10–30 ms each) on an 8-thread pool
---

## Problem and who has it

Running tasks in parallel is easy until the tasks depend on each other. A task has to wait for its prerequisites, and a cycle in the dependency graph will deadlock a naive thread pool. The same problem shows up anywhere work is modelled as a DAG — build steps, data pipelines, job schedulers.

## What I built

FlowGraph is a concurrent task scheduler in C++20 that uses a thread pool to run tasks with dependencies (a DAG).

- **Thread pool** — worker threads pull ready tasks from a queue protected by a mutex and condition variable.
- **Dependency tracking** — each task keeps an atomic dependency count; it becomes runnable only when that count reaches zero.
- **Typed results** — tasks return values through `std::future` and `std::promise`, including `void` tasks and multiple result types.
- **Failure handling** — exceptions thrown inside a task are captured and passed across threads to the caller's future, and dependents are marked failed.
- **Cycle detection** — detects circular dependencies to prevent deadlocks: adding a dependency that would create a cycle throws immediately, before the edge is linked.
- **State tracking** — task state is tracked with atomics (`Pending`, `Running`, `Completed`, `Failed`).

The implementation leans on type erasure, templates, and `std::shared_ptr` / `std::weak_ptr`.

## Architecture diagram

<figure class="arch" data-diagram="flowgraph"></figure>

Tasks enter through `submit` or `enqueue`. Only tasks whose dependency count is zero reach the ready queue, where worker threads pick them up and call `execute()`. When a task finishes, `notify_children()` decrements each child's dependency count and enqueues the children that reach zero.

## Key decisions and trade-offs

<div class="decision-grid">
  <article class="decision">
    <h3>Type-erased queue, templated tasks</h3>
    <dl>
      <dt>Chose</dt>
      <dd>The pool queues a non-template <code>TaskBase</code> pointer; <code>Task&lt;T&gt;</code> and a <code>Task&lt;void&gt;</code> specialisation hold the promise and future.</dd>
      <dt>Why</dt>
      <dd>It lets one thread pool run tasks with any return type while callers still get a typed <code>std::future</code>.</dd>
      <dt>Trade-off</dt>
      <dd>Virtual calls per task and a separate <code>void</code> specialisation to maintain.</dd>
    </dl>
  </article>
  <article class="decision">
    <h3>Weak pointers between tasks</h3>
    <dl>
      <dt>Chose</dt>
      <dd>Parents and children reference each other with <code>std::weak_ptr</code>; tasks inherit <code>enable_shared_from_this</code>.</dd>
      <dt>Why</dt>
      <dd>The dependency graph is bidirectional. If both sides held <code>std::shared_ptr</code>, every linked pair would keep itself alive and leak after completion.</dd>
      <dt>Trade-off</dt>
      <dd>Every traversal has to lock the weak pointer and clean up expired entries.</dd>
    </dl>
  </article>
  <article class="decision">
    <h3>Reject cycles when the edge is added</h3>
    <dl>
      <dt>Chose</dt>
      <dd><code>add_dependency()</code> runs a depth-first reachability check first and throws <code>std::runtime_error</code> if the parent is already reachable.</dd>
      <dt>Why</dt>
      <dd>Failing fast at graph construction is far easier to debug than a thread pool that hangs on tasks which can never become ready.</dd>
      <dt>Trade-off</dt>
      <dd>Each new edge pays for a graph walk and needs a mutex around the dependency list.</dd>
    </dl>
  </article>
  <article class="decision">
    <h3>Atomics for the hot path, mutexes for the lists</h3>
    <dl>
      <dt>Chose</dt>
      <dd><code>dependency_count</code> and task state are <code>std::atomic</code>; children and dependency vectors are guarded by per-task mutexes.</dd>
      <dt>Why</dt>
      <dd>Workers from different threads race to decrement counters when a task finishes; locks are only needed when walking or editing the lists.</dd>
      <dt>Trade-off</dt>
      <dd>More than one synchronisation mechanism in one class, so lock ordering and lifetimes need care.</dd>
    </dl>
  </article>
</div>

## What broke and how I fixed it

<div class="log">
  <article class="log-entry">
    <h3>Dependents could run too early</h3>
    <p><span class="log-tag log-tag--symptom">Symptom</span> A task with unfinished prerequisites must never be picked up by a worker.</p>
    <p><span class="log-tag log-tag--cause">Cause</span> Being enqueued does not mean being ready — a task's dependencies may still be running on other threads.</p>
    <p><span class="log-tag log-tag--fix">Fix</span> <code>enqueue()</code> only pushes a task when <code>is_ready()</code> is true. When a task completes, <code>notify_children()</code> decrements each child's atomic count and enqueues the ones that reach zero — which is exactly what the diamond-dependency test checks.</p>
  </article>
  <article class="log-entry">
    <h3>A cycle would deadlock the pool</h3>
    <p><span class="log-tag log-tag--symptom">Symptom</span> Two tasks depending on each other would wait forever for counts that can never reach zero.</p>
    <p><span class="log-tag log-tag--cause">Cause</span> Nothing validated the graph before linking a new dependency.</p>
    <p><span class="log-tag log-tag--fix">Fix</span> <code>add_dependency()</code> checks reachability first and throws <code>std::runtime_error</code> on a direct or indirect cycle. The test program asserts that a direct cycle is rejected.</p>
  </article>
  <article class="log-entry">
    <h3>Exceptions in a worker thread would vanish or terminate</h3>
    <p><span class="log-tag log-tag--symptom">Symptom</span> A throwing task must deliver its exception to whoever is waiting on the future, and not call <code>std::terminate</code> from a worker thread.</p>
    <p><span class="log-tag log-tag--cause">Cause</span> Worker threads call <code>execute()</code> with no caller on the stack to catch anything.</p>
    <p><span class="log-tag log-tag--fix">Fix</span> <code>Task&lt;T&gt;::execute()</code> catches <code>...</code>, stores the <code>std::exception_ptr</code>, passes it to <code>promise.set_exception()</code>, marks the task <code>Failed</code>, and <code>notify_children()</code> marks dependents failed too.</p>
  </article>
  <article class="log-entry">
    <h3>Tasks leaking after completion</h3>
    <p><span class="log-tag log-tag--symptom">Symptom</span> Parent and child tasks point at each other, so naive ownership would never free them.</p>
    <p><span class="log-tag log-tag--cause">Cause</span> Bidirectional <code>shared_ptr</code> links form reference cycles.</p>
    <p><span class="log-tag log-tag--fix">Fix</span> The links are <code>std::weak_ptr</code>; traversals lock them and erase expired entries.</p>
  </article>
</div>

## Benchmarks and method

The repository ships with a self-checking test program (`main.cpp`) covering simple and diamond dependencies, direct-cycle rejection, typed return values, exception propagation, task state tracking and a stress run. In the stress test, 50 tasks that each sleep 10–30 ms are submitted to an 8-thread pool; one run on Linux compiled with `g++ -std=c++20 -O2 -pthread` completed all 50 tasks in **140 ms** (about 2.8 ms wall-clock per task).

This is a single smoke benchmark of the scheduler's parallel execution, not a speed-up claim against a sequential baseline. The timings depend on the machine and are meant to be reproduced by running the included test program.

## Limits and next steps

- **In-process only.** Tasks and the dependency graph live in memory inside one process; nothing survives a restart and there is no distributed worker pool.
- **No cancellation or priority.** A queued task cannot be cancelled or reordered, and a failed prerequisite marks its dependents failed rather than retrying them.
- **No published comparison benchmark.** The stress test is a smoke check; speed-ups on real workloads against a sequential baseline have not been benchmarked yet.
- **Next steps.** Add a reproducible benchmark harness measuring real workloads against a sequential baseline, then consider cancellation and priority support.
