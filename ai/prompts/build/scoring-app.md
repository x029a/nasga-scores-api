# Publish from a scoring app

Sends results from your own scoring tool to a game you manage.

**Needs:** a coding assistant working in your project, and a token with Read and Write

```text
I'm building on the NASGA Scores API. First read:
- The guide: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md
- The OpenAPI spec: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/openapi/nasga-scores-api.json

There are small clients for Python, Node.js, TypeScript and C# at https://github.com/x029a/nasga-scores-api/tree/main/guides/client. Use one if it fits. Look at my project first and follow its style.

Rules: call the API only from the server or a script, never from browser code. Read the token from NASGA_API_KEY and never write it into a file. Show the API's error messages instead of hiding them. Retry only GET requests.

Also read how saving works: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/docs/saving-results.md

My scoring app holds results for games I manage. Add a "Publish to NASGA Scores" action for one game:

1. Check GET /api/games/{id}/can-edit.
2. Read GET /api/games/{id}/scores/bulk and save a backup copy.
3. Merge my results into that sheet: classes by className, results by stored scoreId, athletes by stored athleteId. Use 0 for new ones. Keep everything on the sheet that my app doesn't know about.
4. Show a preview of every addition, change and removal, and publish only when the user confirms.
5. Send the whole sheet with PUT /api/games/{id}/scores/bulk. Never retry it automatically.
6. Store the scoreId and athleteId from the answer, which is in the order sent, so the next publish updates the same results.
7. If marks are refused, show each one from "invalid" next to its athlete. On a 409, read the sheet again and show a new preview.
8. Read the sheet again and report any differences.

Test the merge well, above all that nothing on the sheet is lost. Use a fake API in the tests: there's no test site, so never write to the real one.
```
