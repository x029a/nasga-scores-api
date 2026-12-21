# Find games

Finds past or upcoming games by place, name or date.

**Needs:** nothing, or a read-only token

```text
Use the NASGA Scores API. First read the guide: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md

Find Highland Games that match what I describe below.

1. For upcoming games, use GET /api/games for this year and next, and keep dates from today on. For past games, search by name and year.
2. Get the website and registration links from GET /api/games/{id}, for up to 10 games.
3. If there was an edition last year, say how many athletes it had.

Give me a table, soonest first: date, name, location, organization, links. If nothing matches, tell me the closest you found. This is read only: don't change anything.

Looking for: [place, name or dates]
```
