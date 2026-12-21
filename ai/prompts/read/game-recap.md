# Recap a game

Class winners, standout marks and a short write-up to share.

**Needs:** nothing, or a read-only token

```text
Use the NASGA Scores API. First read the guide: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md

Write up the results of the game below.

1. Find it with GET /api/games?search=&year=. If several match, ask me which.
2. Read GET /api/games/{id}. If there are no results, tell me and stop.
3. List the top three in each class. Leave out anyone unplaced or marked PR.
4. Pick out the best mark in each event within each class. For class winners, check GET /api/athletes/{id}/personal-bests and say where they equalled their best.
5. Finish with a friendly, factual summary of about 150 words that I can share.

Don't compare marks between classes, because the implements differ. This is read only: don't change anything.

Game: [name and year]
```
