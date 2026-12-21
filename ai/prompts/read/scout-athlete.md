# Scout an athlete

Personal bests, ranks, achievements and how their marks have moved.

**Needs:** nothing, or a read-only token

```text
Use the NASGA Scores API. First read the guide: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md

Scout the athlete below.

1. Find them with GET /api/athletes/search?q=. If several match, ask me which.
2. Read GET /api/athletes/{id}, then /personal-bests, /ranks and /achievements.
3. Get the leader of their main class this season with GET /api/athletes?className=&year=.

Give me:
- Their classes, current ranks and career totals.
- Personal bests by event.
- A table of their best mark in each event by season, worked out from their results. If they changed class, show where, because the implements may differ.
- Their three strongest and three weakest events against the class leader.

This is read only: don't change anything.

Athlete: [name]
```
