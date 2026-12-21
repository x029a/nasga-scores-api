# Head to head

Two athletes compared, including the games they both threw at.

**Needs:** nothing, or a read-only token

```text
Use the NASGA Scores API. First read the guide: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md

Compare the two athletes below.

1. Find each with GET /api/athletes/search?q=. If a name matches several people, ask me which.
2. Read GET /api/athletes/{id}, /personal-bests and /ranks for both.
3. Match their results by gameId and class to find where they met. Show the date, game, class and who placed higher, then the overall tally.
4. Compare their best marks this season, event by event, in the classes they share.

Personal bests may come from different classes with different implements, so say so if you compare them. This is read only: don't change anything.

Athletes: [name] and [name]
```
