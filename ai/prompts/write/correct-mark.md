# Correct a mark

Fixes one athlete's mark and touches nothing else.

**Needs:** a token with Read and Write, for a game you manage

```text
Use the NASGA Scores API. First read the guide: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md
My token is in the NASGA_API_KEY environment variable.

Correct one mark in the game below, and change nothing else.

1. Find the game and check GET /api/games/{id}/can-edit. Stop if canEdit is false.
2. Read GET /api/games/{id}/scores/bulk and find the athlete in that class. If you can't find exactly one, ask me.
3. Change only that mark. Leave the order of athletes alone: if the new mark might change the places, tell me instead of moving anyone.
4. Show me the old and new mark, and confirm that the numbers of classes and results stay the same. Wait for my yes.
5. Send the whole sheet back with PUT /api/games/{id}/scores/bulk.
6. Read it again and confirm that only that mark changed.

Game: [name and date, or id]
Class: [class]
Athlete: [name]
Event: [event]
New mark: [mark]
```
