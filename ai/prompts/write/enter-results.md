# Enter results

Turns a photo, PDF or spreadsheet of results into a checked update to your game.

**Needs:** a token with Read and Write, for a game you manage

```text
Use the NASGA Scores API. First read the guide: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md
My token is in the NASGA_API_KEY environment variable.

I've attached my results for the game below. Enter them.

1. Find the game and check GET /api/games/{id}/can-edit. Stop if canEdit is false.
2. Read every class, athlete and mark from what I attached. List anything you couldn't read or aren't sure of, and ask me before going on. A caber written as a bare number from 1 to 12 could be a clock reading or degrees, so ask.
3. Match each class to one in GET /api/athletes/classes. Ask me about any that don't match.
4. Match each athlete with GET /api/athletes/search?q=. Tell me who you matched, who is uncertain and who would be added as a new athlete.
5. Read GET /api/games/{id}/scores/bulk and merge my results into it. Keep every class and athlete already there, with their ids, even if they aren't in my results.
6. Put athletes in finishing order. Write marks with units: 42' 6" or 12.95m; caber 12:00 if it turned, 45° if it didn't.
7. Show me the full table of changes, with the number of classes and results before and after. Wait for my yes.
8. Send PUT /api/games/{id}/scores/bulk. If marks are refused, nothing was saved: show me the list and fix them with me.
9. Read the sheet again and confirm it matches.

Game: [name and date, or id]
```
