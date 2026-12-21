# Results on a website

A results page for your event, fed from NASGA Scores and cached.

**Needs:** a coding assistant working in your project. A token is optional.

```text
I'm building on the NASGA Scores API. First read:
- The guide: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md
- The OpenAPI spec: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/openapi/nasga-scores-api.json

There are small clients for Python, Node.js, TypeScript and C# at https://github.com/x029a/nasga-scores-api/tree/main/guides/client. Use one if it fits. Look at my project first and follow its style.

Rules: call the API only from the server or a script, never from browser code. Read the token from NASGA_API_KEY and never write it into a file. Show the API's error messages instead of hiding them. Retry only GET requests.

Add a results page for one game to my website.

- On the server, get GET /api/games/{id} and cache it for 10 minutes. If a refresh fails, keep showing the last good copy.
- Show each class as a table: place, athlete (linked to https://nasgascores.com/athletes/{athleteId}) and the events that class threw. Hide events with no marks.
- If there are no athletes yet, show "Results not posted yet".
- Escape all text from the API.
- Add "Results from NASGA Scores", linked to https://nasgascores.com/event-details/{id}.
- Make it readable on a phone, and add tests for a game with results, one without, and an API error.

Game id: [id]
```
