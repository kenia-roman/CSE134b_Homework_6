# Kenia Roman Ortiz — HW6 Portfolio

## Build and preview
Node 22.16.0 was used for the local build (Eleventy 3.1.8). From the repository root:

```sh
npm ci
npm run build
npm start
```
Open the local URL printed by Eleventy (usually http://localhost:8080). Output: `_site/`. Netlify build command: `npm run build`; publish directory: `_site`.
The local build was tested using dependencies included in HW5; fresh `npm ci` still needs verification on your machine.

## Rebuild checks
- Part 1: `src/_includes/base.njk` contains shared navigation and footer. Change the footer, rebuild and inspect `/`, `/about/`, `/experience/`, and `/projects/`. A temporary footer change was verified in all ten generated HTML files and reverted.
- Part 2: `src/_data/projects.json` supplies the index and `src/project.njk` detail template. Start with the first two entries, build, then restore the third entry and build. The index link and third detail page were verified in generated output. Use `/projects/` and `/projects/host-filtering/`.
- Before submission replace these relative paths with or supplement them with actual deployed HTTPS URLs.

## Portfolio Walkthrough

### 1. Visitor task and design decisions
My audience is software engineering recruiters. From the homepage, a recruiter can select Projects, read a project detail page, return to the index, and browse my public GitHub repositories. The repository widget sits on the Projects page because it helps recruiters inspect public code and sort by recency or stars. `src/_includes/base.njk` defines the shared layout; `src/projects/index.njk`, `src/_data/projects.json`, and `src/project.njk` define project content and generated pages. Eleventy produces HTML at build time. `github.js` runs in the browser, requests GitHub data, safely inserts text, and responds to the external sort control. `theme.js` handles theme preferences. The API request happens at runtime, not during the build.

### 2. Testing and failure recovery
The component in `github.js` sets a loading status, checks `response.ok`, and displays the repository count and links on success. Its catch block shows a retry message on failure; the button calls `load()` again without navigation. The static project index and ordinary links do not depend on JavaScript; `src/projects/index.njk` includes a direct GitHub link and noscript fallback.

**Pending deployed observations — replace this paragraph after testing:** record the deployed URL, actual successful repository count, error message after blocking `api.github.com`, successful retry after unblocking, and what you could navigate to with JavaScript disabled. Also verify keyboard controls, preference persistence and both themes. Browser testing was blocked in the preparation environment; these are intended behaviors, not claimed observations.

### 3. Option B — Fetch and error handling
`fetch()` resolves for HTTP error responses such as 404 because an HTTP response was received. In `github.js`, `if(!response.ok) throw new Error(...)` converts non-2xx responses into exceptions caught by the catch block. A visitor sees the failure message and can retry. Verify by blocking the request or overriding its status in browser developer tools.

### 4. Option A — Frequently unavailable API
I would cache the last successful public repository response with a timestamp in `github.js`. On failure, the component would show cached entries labeled with their retrieval time and a retry button; without a cache it would show the existing error and direct GitHub link. I would use localStorage with guarded reads/writes and validate the stored data before rendering. The tradeoff is that cached data can be stale and consumes storage. I would test first-load failure, successful fetch followed by failure, corrupted cache, and successful retry replacing the cached timestamp.

### 5. AI code review
Use the exact assignment prompt with the `load()` method from `github.js`. A maintainability strength is that the same method handles initial loading and retries. A possible improvement is separating the API request and response validation into a helper so the UI state logic is easier to read and test. The tradeoff is an additional function boundary. I would adopt the change only after testing success, HTTP errors, malformed responses and retry. Compare this proposed evaluation with the actual AI response and revise it accordingly.

**Required:** embed your actual readable AI response screenshot here, commit it, and personalize your evaluation. Do not submit this placeholder.

## Extra credit
Deployed SPA: replace with your actual `/explorer/` HTTPS URL. `explorer.js` listens for submit, calls `preventDefault()`, reads the technology, and sends a POST to `https://api.oq-134b.site/validate-inputs` with `Content-Type: application/json` and `JSON.stringify({inputs:{language}})`. The response language drives `show()`, which renders results using the same project data. The URL query stores the filter; `restore()` handles refresh and popstate. Without preventDefault the browser would navigate/reload on form submission instead of retaining the SPA state. Verify live POST, failure/retry, direct result URL, refresh and Back/Forward after deployment.
