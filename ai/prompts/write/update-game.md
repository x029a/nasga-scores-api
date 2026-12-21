# Update a game

Changes a game's dates, place, description or links. Results aren't affected.

**Needs:** a token with Read and Write, for a game you manage

```text
Use the NASGA Scores API. First read the guide: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md
My token is in the NASGA_API_KEY environment variable.

Change the details of the game below.

1. Find the game and check GET /api/games/{id}/can-edit. Stop if canEdit is false.
2. Read GET /api/games/{id} and build the full PUT body from it, following "Update a game's details" in the guide. PUT replaces everything, so keep every detail I didn't mention.
3. Show me only the fields that will change, old and new. Wait for my yes.
4. Send PUT /api/games/{id} once.
5. Read the game again and confirm that only those fields changed.

Leave out photo, administrators and classes so they stay as they are, and keep allowAllNasga as it is.

Game: [name and date, or id]
Change: [what should be different]
```
