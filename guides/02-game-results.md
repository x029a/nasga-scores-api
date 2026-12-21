# Read a game's results

Print every class at a game, with each athlete's place and marks. No token needed.

`GET /api/games/{id}` gives the game and its `classes`. Athletes are already in finishing order. Get an id from [List games](01-list-games.md).

## Python

```python
import sys

from nasga import get

EVENTS = ["braemar", "open", "hwd", "lwd", "hh", "lh", "sheaf", "wob", "caber"]

game = get(f"/api/games/{sys.argv[1]}")
print(f"{game['name']}, {game['location']}")

for cls in game["classes"]:
    print(f"\n{cls['className']}")
    for athlete in cls["athletes"]:
        marks = ", ".join(f"{e} {athlete[e]}" for e in EVENTS if athlete.get(e))
        print(f"  {athlete['place']}  {athlete['athleteName']}: {marks or 'no marks'}")
```

## TypeScript

```typescript
import { get, type Game } from './nasga.ts';

const EVENTS = ['braemar', 'open', 'hwd', 'lwd', 'hh', 'lh', 'sheaf', 'wob', 'caber'] as const;

const game = await get<Game>(`/api/games/${process.argv[2]}`);
console.log(`${game.name}, ${game.location}`);

for (const cls of game.classes) {
  console.log(`\n${cls.className}`);
  for (const athlete of cls.athletes) {
    const marks = EVENTS.filter((e) => athlete[e]).map((e) => `${e} ${athlete[e]}`).join(', ');
    console.log(`  ${athlete.place}  ${athlete.athleteName}: ${marks || 'no marks'}`);
  }
}
```

## Node.js

```javascript
import { get } from './nasga.mjs';

const EVENTS = ['braemar', 'open', 'hwd', 'lwd', 'hh', 'lh', 'sheaf', 'wob', 'caber'];

const game = await get(`/api/games/${process.argv[2]}`);
console.log(`${game.name}, ${game.location}`);

for (const cls of game.classes) {
  console.log(`\n${cls.className}`);
  for (const athlete of cls.athletes) {
    const marks = EVENTS.filter((e) => athlete[e]).map((e) => `${e} ${athlete[e]}`).join(', ');
    console.log(`  ${athlete.place}  ${athlete.athleteName}: ${marks || 'no marks'}`);
  }
}
```

## C#

```csharp
string[] events = ["braemar", "open", "hwd", "lwd", "hh", "lh", "sheaf", "wob", "caber"];

var game = await Nasga.GetAsync($"/api/games/{args[0]}");
Console.WriteLine($"{game["name"]}, {game["location"]}");

foreach (var cls in game["classes"]!.AsArray())
{
    Console.WriteLine($"\n{cls!["className"]}");
    foreach (var athlete in cls["athletes"]!.AsArray())
    {
        var marks = events.Where(e => !string.IsNullOrEmpty((string?)athlete![e])).Select(e => $"{e} {athlete![e]}");
        var line = string.Join(", ", marks);
        Console.WriteLine($"  {athlete!["place"]}  {athlete["athleteName"]}: {(line == "" ? "no marks" : line)}");
    }
}
```

Give the game's id when you run it: `python example.py 1234`, `node example.ts 1234`, `node example.mjs 1234` or `dotnet run --project NasgaExample -- 1234`.

## Tips

- An empty `classes` list usually means results haven't been posted yet.
- A `place` of `---` means unplaced. `PR` means a throw for a personal record outside the competition.
- Older results can hold unusual text in a mark, so don't assume every mark converts to a number.
- Implement weights differ between classes. Only compare marks within one.

**Next:** [Season leaderboard](03-leaderboard.md)
