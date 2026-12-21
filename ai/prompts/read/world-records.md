# World records

Records for a class or event, and how close someone is.

**Needs:** a token with Read

```text
Use the NASGA Scores API. First read the guide: https://raw.githubusercontent.com/x029a/nasga-scores-api/main/ai/AGENTS.md
My token is in the NASGA_API_KEY environment variable.

Answer my question below about world records.

1. Get them with GET /api/world-records.
2. Several records can share a class and event with different implement weights. Show each one's weight. A null weight means the class's usual implement.
3. If I name an athlete, find them with GET /api/athletes/search?q= and use their results in that same class, from GET /api/athletes/{id}. Say how far they are from each record.

Compare distances in metres, using valueMeters, and show me marks as they're written. The results don't say which implement was thrown, so say when that makes a comparison uncertain. This is read only: don't change anything.

Question: [such as "Pro Women records" or "how close is Jane Doe to the Amateur Women A records?"]
```
