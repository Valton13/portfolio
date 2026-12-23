---
title: CodeSight
tagline: A live code architecture visualizer. It watches a codebase, parses it and streams a dependency graph to the browser.
problem: Understanding how an unfamiliar codebase fits together is slow when its dependencies aren't visible.
status: finished
order: 1
flagship: true
diagram: codesight
stack:
  - C++17
  - Python
  - FastAPI
  - gRPC
  - Protocol Buffers
  - tree-sitter
  - React
  - GitHub Actions
  - Render
repo: https://github.com/Valton13/codesight
live: https://codesight-latest.onrender.com/
result:
  value: 360 ms
  label: to build a 4,969-node, 9,173-edge dependency graph from a 300-file codebase
---

## Problem and who has it

Understanding how an unfamiliar codebase fits together is slow. Imports, API routes and call chains are spread across files and languages, and the real dependency graph mostly lives in the head of whoever wrote the code. New contributors, reviewers and teams onboarding onto a service feel it first: every "what breaks if I change this?" question turns into manual searching.

CodeSight turns that into a live map. It watches a codebase, parses it and streams a dependency graph to the browser.

## What I built

CodeSight is a live code architecture visualizer split into three layers that talk to each other:

- **C++17 core** — parses 12 languages with tree-sitter, extracting symbols, imports, API routes and call sites. An inotify file watcher on Linux triggers fresh parses when files change.
- **Python backend** — a gRPC server receives each parsed file over Protocol Buffers, the graph engine builds nodes, edges and metrics, and FastAPI serves the REST API and a WebSocket stream.
- **React frontend** — renders the graph live, with overview, impact analysis, insights and SVG / PNG / Mermaid exports.

Data flows through the system as **C++ parser → gRPC → Python graph engine → FastAPI WebSocket → React**, with throttled live updates.

Capabilities include: 12 languages parsed with tree-sitter, circular dependencies (Tarjan SCC), key files (PageRank), impact analysis, a risk heatmap, API route extraction, and call edges with confidence labels.

Engineering: C++ tests (`ctest`), Python tests (`pytest`), GitHub Actions CI on every push, and a reproducible benchmark script.

## Architecture diagram

<figure class="arch" data-diagram="codesight"></figure>

In production the whole stack runs as one container on one port: FastAPI serves the built React app, the REST API and the WebSocket; the C++ engine runs as a short-lived subprocess per analysis; and the gRPC server listens on loopback only.

## Key decisions and trade-offs

<div class="decision-grid">
  <article class="decision">
    <h3>Split the system by job: C++ parses, Python thinks</h3>
    <dl>
      <dt>Chose</dt>
      <dd>A C++17 core for parsing and a Python backend for the graph, API and WebSocket. The seam is gRPC + Protocol Buffers.</dd>
      <dt>Why</dt>
      <dd>Parsing is CPU-heavy and tree-sitter is native; graph algorithms, FastAPI and WebSockets move faster in Python. A typed contract keeps the two processes honest.</dd>
      <dt>Trade-off</dt>
      <dd>Two toolchains to build and test (CMake + pytest) and a protobuf code-generation step. More moving parts than one language.</dd>
    </dl>
  </article>
  <article class="decision">
    <h3>Stream over WebSocket, throttled on the server</h3>
    <dl>
      <dt>Chose</dt>
      <dd>Push graph state over a WebSocket and cap broadcasts to at most one every 250 ms while a scan is running.</dd>
      <dt>Why</dt>
      <dd>A 300-file scan produces a burst of updates. Throttling keeps the graph feeling live without flooding the browser or the socket.</dd>
      <dt>Trade-off</dt>
      <dd>The server tracks open connections and the client must handle drops, so the frontend retries the socket every 2.5 s.</dd>
    </dl>
  </article>
  <article class="decision">
    <h3>Label call-edge confidence instead of faking certainty</h3>
    <dl>
      <dt>Chose</dt>
      <dd>Resolve call edges with heuristics (self, same-file and imported bindings) and tag each edge as high or medium confidence. Leave dynamic calls unresolved.</dd>
      <dt>Why</dt>
      <dd>Dynamic imports, reflection and dependency injection can hide real edges. Presenting a guess as a fact would make impact analysis misleading.</dd>
      <dt>Trade-off</dt>
      <dd>Some real call edges are missing and impact analysis is a static approximation — which is why the confidence label is part of the data.</dd>
    </dl>
  </article>
  <article class="decision">
    <h3>Iterative Tarjan SCC, not recursive</h3>
    <dl>
      <dt>Chose</dt>
      <dd>Implement Tarjan's strongly connected components with an explicit work stack.</dd>
      <dt>Why</dt>
      <dd>Dependency chains in real codebases can be deep; an explicit stack cannot hit Python's recursion limit on a long chain.</dd>
      <dt>Trade-off</dt>
      <dd>The code is longer and harder to read than the textbook recursive version, so the graph tests carry more of the weight.</dd>
    </dl>
  </article>
</div>

## What broke and how I fixed it

<div class="log">
  <article class="log-entry">
    <h3>The symbol drawer printed a blank type</h3>
    <p><span class="log-tag log-tag--symptom">Symptom</span> Clicking a symbol in the drawer showed its name and line number, but the type was empty.</p>
    <p><span class="log-tag log-tag--cause">Cause</span> The React drawer read <code>s.kind</code>, while the graph payload actually carries <code>type</code>.</p>
    <p><span class="log-tag log-tag--fix">Fix</span> Changed the drawer to read <code>s.type</code> and traced the payload shape end to end.</p>
  </article>
  <article class="log-entry">
    <h3>The repository was carrying every tree-sitter grammar</h3>
    <p><span class="log-tag log-tag--symptom">Symptom</span> Twelve vendored parser grammars made the repo heavy and noisy to clone and review.</p>
    <p><span class="log-tag log-tag--cause">Cause</span> The grammars were committed under <code>third_party/</code> even though they are third-party source.</p>
    <p><span class="log-tag log-tag--fix">Fix</span> Removed them from git and added <code>scripts/fetch_grammars.sh</code>, which fetches them locally and as the first CI step before CMake builds.</p>
  </article>
  <article class="log-entry">
    <h3>Two analyses could overwrite the same graph</h3>
    <p><span class="log-tag log-tag--symptom">Symptom</span> The backend keeps one in-memory graph, so a second analysis starting during a scan would mix two repositories.</p>
    <p><span class="log-tag log-tag--cause">Cause</span> The analysis endpoints had no exclusion around the shared graph state.</p>
    <p><span class="log-tag log-tag--fix">Fix</span> A single non-blocking analysis lock rejects overlapping runs with HTTP 409, and the lock is released in a <code>finally</code> block.</p>
  </article>
  <article class="log-entry">
    <h3>The public demo could scan its own filesystem</h3>
    <p><span class="log-tag log-tag--symptom">Symptom</span> Local-folder analysis is useful locally, but on a public host it would let a stranger ask the server to read its own paths.</p>
    <p><span class="log-tag log-tag--cause">Cause</span> Local scanning reads arbitrary paths, and the public endpoints had no guard rails around it.</p>
    <p><span class="log-tag log-tag--fix">Fix</span> Local scanning is off by default (<code>CODESIGHT_ALLOW_LOCAL=0</code>), gRPC binds to loopback only, and I added per-IP rate limiting plus clone pruning to keep disk use bounded.</p>
  </article>
</div>

## Benchmarks and method

Benchmarked on a 300-file codebase with the project's reproducible benchmark script (`scripts/bench.sh` → `python/bench.py`). The published run uses the repository's own Python directory (300 files, single-language workload).

<p class="fig-caption table-hint">Swipe the table sideways to see every column →</p>

| What | Result | How it was measured |
| --- | --- | --- |
| Parser throughput | **550 files/sec** (1.8 ms per file) | C++ parser over the 300-file codebase |
| Graph build | **360 ms** | Python graph engine building the graph below |
| Graph size | **4,969 nodes**, **9,173 edges** | Dependency graph built from the 300-file codebase |
| Call sites | **15,979** | Call sites extracted by the C++ parser |
| Resolved call edges | **2,387** | Call edges resolved by the graph engine from those call sites |

That is **2,387 of 15,979 call sites resolved (about 15%)**. Resolution uses heuristics (self, same-file and imported bindings) and leaves dynamic calls unresolved, so missing call edges are expected rather than hidden; each resolved edge carries a high or medium confidence label.

The raw numbers and the command to reproduce them live in the repository (`docs/metrics.json` and `scripts/bench.sh`).

## Limits and next steps

- **Linux-only file watcher.** Live watching uses inotify, so the watcher works on Linux only.
- **Static analysis has a ceiling.** Dynamic imports, reflection and dependency injection can hide real edges, and call edges carry confidence labels for that reason.
- **The hosted demo is bounded.** It scans up to 300 files per analysis, runs one analysis at a time, and on Render's free tier it sleeps after idle time, so the first request can be slow while the server wakes.
- **Next steps.** Watcher support beyond Linux, and stronger call resolution for dynamic dispatch.
