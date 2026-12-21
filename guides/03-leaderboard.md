# Season leaderboard

Show the rankings for a season and class. No token needed.

`GET /api/athletes` ranks athletes by `total`: up to 1,000 points for each event, added up. Narrow it with `year`, `gender`, `classGroup`, `ageBand` or an exact `className`.

For the values you can use, call `GET /api/athletes/classes` (names), `GET /api/athletes/class-taxonomy` (grouped) and `GET /api/athletes/years` (seasons).

## Python

```python
from nasga import get

season = get("/api/athletes/years", gender="Women")[0]
board = get("/api/athletes", year=season, gender="Women", classGroup="Pro", pageSize=10)

print(f"Pro women, {season}: top 10 of {board['totalCount']}")
for row in board["athletes"]:
    print(f"  #{row['rank']} {row['name']}: {row['total']:.0f} points in {row['gamesPlayed']} games")

print("\nWomen's classes:")
for group in get("/api/athletes/class-taxonomy", gender="Women", year=season):
    print(f"  {group['classGroup']}: {', '.join(c['name'] for c in group['classes'])}")
```

## TypeScript

```typescript
import { get, type Leaderboard } from './nasga.ts';

const [season] = await get<number[]>('/api/athletes/years', { gender: 'Women' });
const board = await get<Leaderboard>('/api/athletes', {
  year: String(season), gender: 'Women', classGroup: 'Pro', pageSize: '10',
});

console.log(`Pro women, ${season}: top 10 of ${board.totalCount}`);
for (const row of board.athletes) {
  console.log(`  #${row.rank} ${row.name}: ${row.total.toFixed(0)} points in ${row.gamesPlayed} games`);
}

console.log("\nWomen's classes:");
const groups = await get<{ classGroup: string; classes: { name: string }[] }[]>(
  '/api/athletes/class-taxonomy', { gender: 'Women', year: String(season) },
);
for (const group of groups) {
  console.log(`  ${group.classGroup}: ${group.classes.map((c) => c.name).join(', ')}`);
}
```

## Node.js

```javascript
import { get } from './nasga.mjs';

const [season] = await get('/api/athletes/years', { gender: 'Women' });
const board = await get('/api/athletes', { year: season, gender: 'Women', classGroup: 'Pro', pageSize: 10 });

console.log(`Pro women, ${season}: top 10 of ${board.totalCount}`);
for (const row of board.athletes) {
  console.log(`  #${row.rank} ${row.name}: ${row.total.toFixed(0)} points in ${row.gamesPlayed} games`);
}

console.log("\nWomen's classes:");
for (const group of await get('/api/athletes/class-taxonomy', { gender: 'Women', year: season })) {
  console.log(`  ${group.classGroup}: ${group.classes.map((c) => c.name).join(', ')}`);
}
```

## C#

```csharp
var season = (int)(await Nasga.GetAsync("/api/athletes/years?gender=Women"))[0]!;
var board = await Nasga.GetAsync($"/api/athletes?year={season}&gender=Women&classGroup=Pro&pageSize=10");

Console.WriteLine($"Pro women, {season}: top 10 of {board["totalCount"]}");
foreach (var row in board["athletes"]!.AsArray())
    Console.WriteLine($"  #{row!["rank"]} {row["name"]}: {(double)row["total"]!:0} points in {row["gamesPlayed"]} games");

Console.WriteLine("\nWomen's classes:");
foreach (var group in (await Nasga.GetAsync($"/api/athletes/class-taxonomy?gender=Women&year={season}")).AsArray())
    Console.WriteLine($"  {group!["classGroup"]}: {string.Join(", ", group["classes"]!.AsArray().Select(c => c!["name"]))}");
```

## Tips

- For Masters, add an age band: `classGroup=Masters&ageBand=40-49`.
- For one exact class: `className=Amateur%20Men%20A`. Repeat it for several.
- Each row's `breakdown` shows the points for every event.
- For a quick home-page list, `GET /api/dashboard/top-athletes?limit=5` gives the top men and women together.

**Next:** [Athletes](04-athletes.md)
