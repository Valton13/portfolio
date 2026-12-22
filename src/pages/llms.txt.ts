import type { APIRoute } from 'astro';
import { site } from '../data/site';

/**
 * Plain-text summary of the portfolio for AI assistants and LLM crawlers.
 * Served at /llms.txt. Keep the facts here in sync with the rest of the site.
 */
export const GET: APIRoute = ({ site: astroSite }) => {
  const origin = astroSite?.origin ?? '';

  const body = `# ${site.name}

> ${site.role} in ${site.location}. ${site.oneLiner} Seeking a backend internship or job.

## Links

- GitHub: ${site.links.github}
- Email: ${site.email}
- LinkedIn: ${site.links.linkedin}
- LeetCode: ${site.links.leetcode} (267 solved: 72 easy, 167 medium, 28 hard)
- Codeforces: 3 contests
- Resume: ${origin}${site.links.resume}
- Portfolio: ${origin}/

## Experience

Backend Development Intern, Edu-Lab (Mumbai), April–June 2025.
- Fixed OTP login failures (Python, Flask, Redis), cutting failed sign-ins from about 18% to under 2% for 2,000+ monthly active users.
- Reworked cookie-based session handling, reducing session-related support tickets by about 35%.
- Added a Redis-backed rate limiter on OTP endpoints (5 requests per minute per phone number), reducing SMS spend by about 20%.
- Validated and loaded 10,000+ student and course records into the production PostgreSQL database.

## Projects

### CodeSight (flagship)
Live code architecture visualizer. Watches a codebase, parses it and streams a dependency graph to the browser.
- Data flow: C++ parser → gRPC → Python graph engine → FastAPI WebSocket → React, with throttled live updates.
- Stack: C++17, Python, FastAPI, gRPC, Protocol Buffers, tree-sitter, React, GitHub Actions, Render.
- Repo: https://github.com/Valton13/codesight
- Live demo: https://codesight-latest.onrender.com/
- Case study: ${origin}/projects/codesight/
- Features: 12 languages, circular dependencies (Tarjan SCC), key files (PageRank), impact analysis, risk heatmap, API route extraction, call edges with confidence labels.
- Benchmark on a 300-file codebase: parser handles 550 files/sec (1.8 ms per file); graph of 4,969 nodes and 9,173 edges built in 360 ms; 15,979 call sites and 2,387 resolved call edges.
- Known limit: the file watcher works on Linux only.

### Smart Document Redactor
A service that finds and removes personal information (PII) in PDFs so they are safer to share.
- Stack: Python, NLP, regex, Flask, Docker, PostgreSQL, Redis, PyMuPDF, pdfplumber.
- Detects 24+ PII types (including names, emails, phone numbers, bank accounts, Aadhaar) using regex and NLP.
- Removes the underlying text rather than only drawing black boxes.
- Files are processed in memory and auto-deleted after 5 minutes; job metadata is stored in PostgreSQL; Redis caching and per-client rate limiting on the REST API.
- Repo: https://github.com/Valton13/pdf-redactor
- Case study: ${origin}/projects/smart-document-redactor/

### FlowGraph
A concurrent task scheduler in C++20 that uses a thread pool to run tasks with dependencies (a DAG).
- Features: detects circular dependencies to prevent deadlocks, returns different result types via std::future and std::promise, passes exceptions across threads, tracks state with atomics.
- C++ techniques: type erasure, templates, std::shared_ptr and std::weak_ptr.
- Repo: https://github.com/Valton13/Thread_worker_conc
- Case study: ${origin}/projects/flowgraph/

### In progress (unfinished)

- Toy Redis: a Redis clone built from scratch. Next step is running it on a VPS behind a Flask app.
- Make Your Own OS in 2000 Lines: a project to build a small operating system.
- SnapSync: a planned peer-to-peer folder sync tool with a C++ core and a Python layer.

## Skills

- Languages: Python, C++ (C++20), C, SQL, JavaScript, TypeScript
- Backend and APIs: REST, FastAPI, Flask, gRPC, Protocol Buffers, WebSockets, microservices
- Databases: PostgreSQL, Redis, MongoDB, DynamoDB, Neo4j
- Systems: multithreading, concurrency, POSIX threads, Linux, IPC, CMake
- DevOps and testing: Docker, Kubernetes, Git, GitHub Actions, Render, pytest, ctest, Prometheus, Grafana
- Frontend: React, Vite
- ML and data: scikit-learn, PyTorch, TensorFlow, NLP, regex
- Algorithms: data structures, graphs, dynamic programming, backtracking
- Other: PyMuPDF, pdfplumber, tree-sitter

## Education

B.Tech in Computer Engineering, Mumbai University, expected 2027, CGPA 8.5.
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
