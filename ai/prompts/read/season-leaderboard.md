# Season leaderboard

The top 10 in a class, and what decided it.

**Needs:** nothing, or a read-only token

```text
Use the NASGA Scores API. First read the guide: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md

Recap the season for the class and year below.

1. Check the class name with GET /api/athletes/classes, and the season with GET /api/athletes/years.
2. Get the rankings with GET /api/athletes?className=&year=&pageSize=100.
3. Show the top 10: rank, athlete, points, games.
4. Use each row's breakdown to explain which events separated the top three.
5. Point out the closest battles, and anyone ranked high from only a few games.

End with five short bullet points I could post. If the season isn't over, say the rankings can still change. This is read only: don't change anything.

Class: [such as Masters Men 40-49]
Year: [such as 2026]
```
