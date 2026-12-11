
# Kenia Roman Ortiz — HW6 Portfolio

## Build and Preview

Node 22.16.0 was used for the local build with Eleventy 3.1.8.

From the repository root, run:

```sh
npm ci

npm run build
npx eleventy --serve
```

Open the local URL printed by Eleventy, usually http://localhost:8080/.

- Generated output directory: `_site/`
- Netlify build command: `npm run build`
- Netlify publish directory: `_site`
- GitHub repository: https://github.com/kenia-roman/CSE134b_Homework_6
- Deployed portfolio: https://cse134b-ssg.netlify.app/

## Rebuild Checks

### Part 1 — Shared Layout

The `src/_includes/base.njk` file contains the shared navigation, footer, and page layout. Editing this file and rebuilding the website updates every page that uses the shared template.

A temporary footer change was verified in all ten generated HTML files and subsequently reverted.

Affected deployed pages:

- [Homepage](https://cse134b-ssg.netlify.app/)
- [About](https://cse134b-ssg.netlify.app/about/)
- [Experience](https://cse134b-ssg.netlify.app/experience/)
- [Leadership](https://cse134b-ssg.netlify.app/leadership/)
- [Projects](https://cse134b-ssg.netlify.app/projects/)

### Part 2 — Generated Collection

The `src/_data/projects.json` file serves as the single source of truth for the project collection. The data is used by `src/projects/index.njk` to generate the collection index and `src/project.njk` to generate individual project detail pages.

To reproduce the rebuild check:

1. Keep the first two entries in `projects.json`.
2. Run `npm run build`.
3. Restore the third project entry.
4. Run `npm run build` again.
5. Verify that the third project appears on the collection index and has its own detail page without modifying either template.

The third project link and its individual detail page were successfully verified in the generated output.

- [Project Collection](https://cse134b-ssg.netlify.app/projects/)
- [Generated Third Project](https://cse134b-ssg.netlify.app/projects/host-filtering/)

## Portfolio Walkthrough

### 1. Visitor Task and Design Decisions

My intended audience is software engineering recruiters who want to learn about my technical experience, leadership involvement, and software development projects.

Starting from my deployed homepage, a recruiter can navigate to the Projects page, select an individual project, read its details, return to the collection index, and explore my public GitHub repositories.

I placed the GitHub Web Component on the Projects page because it allows recruiters to explore my public code and sort repositories by recently updated or most starred. This provides additional insight into my technical experience without requiring visitors to immediately leave my portfolio.

The relevant source files include:

- `src/_includes/base.njk`: Shared navigation, footer, and page layout.
- `src/projects/index.njk`: Project collection index.
- `src/_data/projects.json`: Structured project content.
- `src/project.njk`: Shared project detail template.
- `github.js`: GitHub Web Component and API integration.
- `theme.js`: Theme switching and preference handling.
- `style.css`: Shared styling and responsive layout.

Eleventy generates the portfolio's HTML pages at build time. The GitHub Web Component runs in the browser, retrieves live repository data, safely inserts content into the DOM, and responds to the external sorting control.

The API request occurs at runtime rather than during the static build.

### 2. Testing and Failure Recovery

I tested my Web Component on the deployed Projects page:

https://cse134b-ssg.netlify.app/projects/

#### Successful API Request

The component successfully loaded 11 public GitHub repositories.

During the request, the `load()` method in `github.js` displays a loading message. After a successful response, the component displays repository names, descriptions, programming languages, star counts, and links.

The component checks `response.ok` and verifies that the returned data is an array before rendering the repositories.

#### API Failure

I simulated an API failure using Chrome DevTools by setting the network connection to Offline and clicking the repository loading button.

The component successfully displayed the following error message:

"Could not load repositories. Please retry or use the direct GitHub link."

The catch block in `github.js` handles the failed request, while the finally block re-enables the retry button.

#### Retry and Recovery

After restoring the network connection, I clicked the "Load repositories / retry" button. All 11 repositories successfully reappeared without requiring a page refresh.

The button's event listener calls the `load()` method again, allowing the component to recover from a failed request.

#### JavaScript Disabled

I disabled JavaScript using Chrome DevTools and refreshed the deployed website.

The navigation, project collection, individual project pages, and direct GitHub link remained accessible.

The live repository component was unavailable, but the noscript fallback in `src/projects/index.njk` provided an alternative way to access my GitHub profile.

This demonstrates that the core portfolio content remains accessible without JavaScript.

#### Additional Testing

I also successfully verified the following:

- The external sorting control correctly updates the repository order.
- The selected sorting preference persists after refreshing through localStorage.
- The component remains readable in both light and dark themes.
- Interactive controls are accessible through keyboard navigation.
- Keyboard focus indicators are visible.
- The layout remains readable at narrow viewport widths.

All tested behaviors passed successfully on the deployed website.

### 3. Option B — Fetch and Error Handling

The `fetch()` function does not automatically enter the catch block when receiving an HTTP 404 response because the server successfully returned an HTTP response, even though the requested resource was not found.

In `github.js`, I explicitly check the response status:

```javascript
if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
}
```

This converts unsuccessful HTTP responses into exceptions that are handled by the catch block.

When an error occurs, the visitor receives a clear failure message and can retry the request without refreshing the entire page.

To verify this behavior specifically for HTTP errors, I would simulate a 404 response and confirm that the component displays the failure message rather than attempting to render the unsuccessful response.

I would then restore the valid endpoint and verify that clicking the retry button successfully loads the repositories.

### 4. Option A — Frequently Unavailable API

If the GitHub API became frequently unavailable, I would improve the component by caching the last successful repository response with a timestamp.

From a design perspective, this would allow recruiters to continue browsing repository information even when the API is temporarily unavailable. Cached information would be clearly labeled with its retrieval time so visitors would understand that it might not reflect the latest repository updates.

From a technical perspective, I would modify the `load()` method in `github.js` to store successful responses and timestamps in localStorage.

If a request failed, the component would check for valid cached data before displaying the existing error message.

If cached data were available, the component would render it alongside a warning and retry button. If no cached data were available, it would retain the existing error message and direct GitHub link.

I would also use guarded localStorage reads and writes and validate cached data before rendering it.

The tradeoff is that cached information can become outdated and requires additional storage, validation, and error-handling logic.

To verify this improvement, I would test:

- An initial request failure without cached data.
- A successful request followed by an API failure.
- Invalid or corrupted cached data.
- Correct display of the cached data timestamp.
- Successful retry and replacement of the cached data and timestamp.

### 5. Evaluate an AI Code Review

I selected my GitHub Web Component in `github.js` for a maintainability review.

#### AI Code Review Screenshot

![AI Code Review](media/ai_review.jpg)

#### AI Recommendation

The AI identified the separation between the `load()` and `render()` methods as an existing maintainability strength. This separation allows developers to modify the component's presentation without changing its API request logic.

The AI recommended extracting the hardcoded GitHub username into a configurable component attribute.

In my implementation, `kenia-roman` appears in the API endpoint on line 14 and the repository URL construction on line 24. These two occurrences support the AI's recommendation that duplicated configuration could be reduced.

#### My Evaluation

I would adopt this recommendation because it would improve the component's reusability and maintainability.

Another developer could configure the component to display a different GitHub user's repositories without modifying its JavaScript implementation. It would also reduce the possibility of inconsistencies caused by updating the username in one location but not the other.

However, the tradeoff is that configurable usernames would require additional validation and testing, particularly when an invalid or nonexistent username is provided.

#### Verification

To verify the proposed improvement, I would test the existing username, another valid GitHub username, and an invalid username.

I would verify that:

- Repository data corresponds to the configured username.
- Repository links direct visitors to the correct GitHub account.
- Sorting continues to work correctly.
- Saved sorting preferences persist after refreshing.
- Failed requests display an appropriate error message.
- The retry button remains functional.

This recommendation is a proposed future improvement and has not been implemented.

## Extra Credit — Single-Page Project Explorer

Deployed SPA:

https://cse134b-ssg.netlify.app/explorer/

The Project Explorer allows visitors to filter portfolio projects by technology without requiring a full page reload.

The implementation is located in `explorer.js`.

### SPA Navigation

The application provides a technology selection view and a filtered project results view. Visitors can move between these views without reloading the entire webpage.

The URL query stores the selected filter, allowing visitors to share a result URL. The `restore()` function handles page refreshes and browser history navigation through the popstate event.

### API Integration

The form's submit event handler calls `preventDefault()`, reads the selected technology, and sends a POST request to:

https://api.oq-134b.site/validate-inputs

The request uses:

- HTTP method: POST
- Content-Type: application/json
- Request body: `JSON.stringify({inputs: {language}})`

The HTTP response is checked before the returned language is passed to the `show()` function, which displays matching projects using the structured project data.

### Form Submission

The `preventDefault()` method prevents the browser from performing its default form submission.

Without this method, the browser would navigate or reload the page instead of preserving the SPA state.

### Feedback and Error Handling

The implementation includes:

- Loading feedback while waiting for the API response.
- HTTP response status checking.
- Filtered results based on the returned language.
- Error feedback when a request fails.
- Retry functionality.
- No-match feedback when no projects satisfy the filter.


