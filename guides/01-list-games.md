# List games

Find games by season or name, and see what's coming up. No token needed.

- `GET /api/games` lists games, newest first. Filter with `year`, `month` and `search`.
- `GET /api/dashboard/upcoming-games` lists the next ones, soonest first.
- `GET /api/games/years` lists the years that have games.

The list comes in pages. Ask for page 1, then keep going until you have `totalCount` games. With `requireLinkedScores=true` you get only games that have results.

## Python

```python
from nasga import get

print("Coming up:")
for game in get("/api/dashboard/upcoming-games", limit=5):
    print(f"  {game['date'][:10]}  {game['title']} ({game['location']})")

games = []
page = 1
while True:
    answer = get("/api/games", year=2026, requireLinkedScores="true", page=page, pageSize=200)
    games += answer["games"]
    if not answer["games"] or len(games) >= answer["totalCount"]:
        break
    page += 1

print(f"\n{len(games)} games with results in 2026. The latest:")
for game in games[:10]:
    print(f"  {game['id']}  {game['date'][:10]}  {game['name']}: {game['athleteCount']} athletes")
```

## TypeScript

```typescript
import { get, type GameList, type GameSummary, type UpcomingGame } from './nasga.ts';

console.log('Coming up:');
for (const game of await get<UpcomingGame[]>('/api/dashboard/upcoming-games', { limit: '5' })) {
  console.log(`  ${game.date?.slice(0, 10)}  ${game.title} (${game.location})`);
}

const games: GameSummary[] = [];
for (let page = 1; ; page++) {
  const answer = await get<GameList>('/api/games', {
    year: '2026', requireLinkedScores: 'true', page: String(page), pageSize: '200',
  });
  games.push(...answer.games);
  if (answer.games.length === 0 || games.length >= answer.totalCount) break;
}

console.log(`\n${games.length} games with results in 2026. The latest:`);
for (const game of games.slice(0, 10)) {
  console.log(`  ${game.id}  ${game.date?.slice(0, 10)}  ${game.name}: ${game.athleteCount} athletes`);
}
```

## Node.js

```javascript
import { get } from './nasga.mjs';

console.log('Coming up:');
for (const game of await get('/api/dashboard/upcoming-games', { limit: 5 })) {
  console.log(`  ${game.date?.slice(0, 10)}  ${game.title} (${game.location})`);
}

const games = [];
for (let page = 1; ; page++) {
  const answer = await get('/api/games', { year: 2026, requireLinkedScores: true, page, pageSize: 200 });
  games.push(...answer.games);
  if (answer.games.length === 0 || games.length >= answer.totalCount) break;
}

console.log(`\n${games.length} games with results in 2026. The latest:`);
for (const game of games.slice(0, 10)) {
  console.log(`  ${game.id}  ${game.date?.slice(0, 10)}  ${game.name}: ${game.athleteCount} athletes`);
}
```

## C#

```csharp
using System.Text.Json.Nodes;

static string Day(JsonNode? date) => ((string?)date)?[..10] ?? "no date";

Console.WriteLine("Coming up:");
foreach (var game in (await Nasga.GetAsync("/api/dashboard/upcoming-games?limit=5")).AsArray())
    Console.WriteLine($"  {Day(game!["date"])}  {game["title"]} ({game["location"]})");

var games = new List<JsonNode>();
for (var page = 1; ; page++)
{
    var answer = await Nasga.GetAsync($"/api/games?year=2026&requireLinkedScores=true&page={page}&pageSize=200");
    var batch = answer["games"]!.AsArray();
    games.AddRange(batch.Select(g => g!));
    if (batch.Count == 0 || games.Count >= (int)answer["totalCount"]!) break;
}

Console.WriteLine($"\n{games.Count} games with results in 2026. The latest:");
foreach (var game in games.Take(10))
    Console.WriteLine($"  {game["id"]}  {Day(game["date"])}  {game["name"]}: {game["athleteCount"]} athletes");
```

## Tips

- To find one game, use `search`: `/api/games?search=celtic&year=2026`.
- `lite=true` is faster when you don't need `athleteCount`, which is then 0.
- A game's page is `https://nasgascores.com/event-details/{id}`.

**Next:** [Read a game's results](02-game-results.md)
