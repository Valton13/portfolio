---
title: Smart Document Redactor
tagline: A service that finds and removes personal information (PII) in PDFs, so they are safer to share.
problem: Sharing a PDF can expose personal information that is buried in its text.
status: finished
order: 2
flagship: false
diagram: smart-document-redactor
stack:
  - Python
  - NLP
  - regex
  - Flask
  - Docker
  - PostgreSQL
  - Redis
  - PyMuPDF
  - pdfplumber
repo: https://github.com/Valton13/pdf-redactor
result:
  value: 24+
  label: PII types detected, including names, emails, phone numbers, bank accounts and Aadhaar
---

## Problem and who has it

Sharing a PDF can expose personal information that is buried in its text: names, emails, phone numbers, bank accounts, Aadhaar numbers. Drawing a black box over the page does not solve it, because the characters underneath can still be copied out. Anyone who has to send PDFs outside their team — or outside their organisation — has this problem.

## What I built

Smart Document Redactor is a service that finds and removes personal information (PII) in PDFs so they are safer to share.

- **Extraction** — pulls text out with PyMuPDF, with pdfplumber as a fallback.
- **Detection** — finds 24+ PII types (including names, emails, phone numbers, bank accounts and Aadhaar numbers) using regex and NLP.
- **Removal** — removes the underlying text from the PDF instead of only drawing black boxes.
- **Service** — a REST API built with Python and Flask, containerized with Docker, using PostgreSQL for job metadata and Redis for caching and per-client rate limiting. Files are processed in memory and auto-deleted after 5 minutes; files of 50+ pages are handled with multithreading.

<img src="/screenshots/redactor-sample.png" width="1280" height="800" loading="lazy" decoding="async" alt="Mockup of the Smart Document Redactor interface with fake sample data. A sample PDF shows redacted fields next to a detected PII list.">

<p class="fig-caption">Illustrative UI mockup with fake sample data — there is no live demo yet.</p>

## Architecture diagram

<figure class="arch" data-diagram="smart-document-redactor"></figure>

A PDF goes in through the REST API, text is extracted with PyMuPDF (pdfplumber as fallback), regex + NLP detection produces PII spans, and the redactor removes that text before returning the redacted file. Job metadata lives in PostgreSQL; Redis handles caching and per-client rate limiting. Files stay in memory and are auto-deleted after 5 minutes.

## Key decisions and trade-offs

<div class="decision-grid">
  <article class="decision">
    <h3>Remove the text, don't cover it</h3>
    <dl>
      <dt>Chose</dt>
      <dd>Apply PyMuPDF redaction annotations and apply them, which deletes the underlying characters, then clean the document structure and strip metadata.</dd>
      <dt>Why</dt>
      <dd>A black rectangle leaves the original text in the file, where copy-paste still reaches it.</dd>
      <dt>Trade-off</dt>
      <dd>Destructive redaction has no undo, and it is harder to get right than drawing shapes — the target text has to be located on the page precisely.</dd>
    </dl>
  </article>
  <article class="decision">
    <h3>Two text extractors: PyMuPDF first, pdfplumber as fallback</h3>
    <dl>
      <dt>Chose</dt>
      <dd>Extract with PyMuPDF as the primary path and fall back to pdfplumber.</dd>
      <dt>Why</dt>
      <dd>PDFs are laid out in many different ways; when one extractor struggles with a document, the other can still recover its text.</dd>
      <dt>Trade-off</dt>
      <dd>Two parsing libraries to maintain and test, and a slower path whenever the fallback runs.</dd>
    </dl>
  </article>
  <article class="decision">
    <h3>Process in memory and delete after 5 minutes</h3>
    <dl>
      <dt>Chose</dt>
      <dd>Keep documents in memory during processing, store only job metadata in PostgreSQL, and auto-delete files after 5 minutes.</dd>
      <dt>Why</dt>
      <dd>It limits how long sensitive documents sit around while keeping job state queryable.</dd>
      <dt>Trade-off</dt>
      <dd>Results have a short expiry window, and memory becomes the constraint for large files and concurrent jobs.</dd>
    </dl>
  </article>
  <article class="decision">
    <h3>Redis for caching and per-client rate limiting</h3>
    <dl>
      <dt>Chose</dt>
      <dd>Use Redis for caching and per-client rate limiting on the REST API.</dd>
      <dt>Why</dt>
      <dd>It avoids repeating identical work and keeps one client from consuming the service.</dd>
      <dt>Trade-off</dt>
      <dd>One more service to run and keep healthy next to the API.</dd>
    </dl>
  </article>
</div>

## What broke and how I fixed it

<div class="log">
  <article class="log-entry">
    <h3>Some PDFs extracted badly with a single parser</h3>
    <p><span class="log-tag log-tag--symptom">Symptom</span> Cross-format text extraction failed or came back incomplete on some PDFs.</p>
    <p><span class="log-tag log-tag--cause">Cause</span> Relying on one extraction library meant any document it handled poorly produced no usable text — and no text means nothing to detect.</p>
    <p><span class="log-tag log-tag--fix">Fix</span> Kept PyMuPDF as the primary extractor and added pdfplumber as a fallback when extraction fails.</p>
  </article>
  <article class="log-entry">
    <h3>Detected text didn't line up with the page</h3>
    <p><span class="log-tag log-tag--symptom">Symptom</span> A PII span found in extracted text could not always be located on the page with a direct search — line breaks, extra spaces and casing got in the way.</p>
    <p><span class="log-tag log-tag--cause">Cause</span> The redactor needs rectangles on the actual page, not character offsets in a string.</p>
    <p><span class="log-tag log-tag--fix">Fix</span> Added a coordinate mapper that normalises whitespace and case, tries an exact search first, then a context-window search, then a fuzzy pass over text blocks.</p>
  </article>
  <article class="log-entry">
    <h3>Metadata survived the redaction</h3>
    <p><span class="log-tag log-tag--symptom">Symptom</span> Even after text was removed, PDF metadata could still carry the author or title.</p>
    <p><span class="log-tag log-tag--cause">Cause</span> Redaction annotations only touch page content; document properties are stored separately.</p>
    <p><span class="log-tag log-tag--fix">Fix</span> Added a metadata pass that blanks author, creator, producer, title, subject and keywords and drops XMP metadata, with a test that checks the output.</p>
  </article>
  <article class="log-entry">
    <h3>Rate-limit headers were missing on successful responses</h3>
    <p><span class="log-tag log-tag--symptom">Symptom</span> Rate-limit headers were missing on 200 and 202 responses.</p>
    <p><span class="log-tag log-tag--cause">Cause</span> Headers were attached on the error path instead of to every response.</p>
    <p><span class="log-tag log-tag--fix">Fix</span> Moved header injection into middleware so every response carries the remaining limit, the limit and the tier.</p>
  </article>
  <article class="log-entry">
    <h3>50+ page files were slow page by page</h3>
    <p><span class="log-tag log-tag--symptom">Symptom</span> Long documents took too long when processed one page at a time.</p>
    <p><span class="log-tag log-tag--cause">Cause</span> Page processing ran sequentially.</p>
    <p><span class="log-tag log-tag--fix">Fix</span> Used multithreading for files of 50+ pages.</p>
  </article>
</div>

## Benchmarks and method

No benchmark or accuracy percentage is published here yet. An accuracy figure is **not shown** because the way it was measured is not documented yet — without the dataset, sample size and scoring method, there is no honest number to put on this page.

What is stated so far: the service detects **24+ PII types** — including names, emails, phone numbers, bank accounts and Aadhaar numbers — using regex and NLP, and processes files in memory with auto-deletion after 5 minutes. Once the accuracy measurement is written down, it and its method will go here.

## Limits and next steps

- **No live demo yet.** The interface screenshot on this page is a mockup built with fake sample data.
- **Detection depends on extracted text.** If extraction returns nothing, there is nothing to detect.
- **Short retention window.** Files are auto-deleted after 5 minutes, so the redacted copy has to be downloaded within that window.
- **Accuracy is not yet documented.** No accuracy percentage is claimed until the measurement method is published.
- **Next steps.** Publish a live demo, document the accuracy measurement, and add a walkthrough on a public sample document.
