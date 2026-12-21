# Copy results to a database

A nightly job that keeps your own copy of games and results.

**Needs:** a coding assistant working in your project. A token is optional.

```text
I'm building on the NASGA Scores API. First read:
- The guide: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md
- The OpenAPI spec: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/openapi/nasga-scores-api.json

There are small clients for Python, Node.js, TypeScript and C# at https://github.com/x029a/nasga-scores-api/tree/main/guides/client. Use one if it fits. Look at my project first and follow its style.

Rules: call the API only from the server or a script, never from browser code. Read the token from NASGA_API_KEY and never write it into a file. Show the API's error messages instead of hiding them. Retry only GET requests.

Write a nightly job that copies NASGA results into my database for the years below.

- For each year, page through GET /api/games?year=&pageSize=200, then get GET /api/games/{id} for each game. One request at a time, with a short pause.
- Store games, classes, athletes and results by their NASGA ids. Keep marks as text, exactly as given.
- Remove a result only after its game was read successfully and the result wasn't in it. An error must never delete anything.
- Make it safe to stop and run again. Save each game in its own transaction.
- After the first run, read past seasons again only once a week.
- Log what was added, changed and removed, and end with an error if any game failed.
- Add tests, including one where the API fails halfway.

Years: [such as 2024 to 2026]
```
