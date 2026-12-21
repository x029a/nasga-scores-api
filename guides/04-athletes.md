# Athletes

Find an athlete, then get their results, personal bests, ranks and achievements. No token needed.

1. `GET /api/athletes/search?q=` finds up to 10 people by name.
2. `GET /api/athletes/{id}` gives the profile and every result.
3. `/personal-bests`, `/ranks` and `/achievements` after the id give the rest.

## Python

```python
import sys

from nasga import get

matches = get("/api/athletes/search", q=sys.argv[1])
if not matches:
    sys.exit("No one by that name.")
if len(matches) > 1:
    print("Several matches, using the first:", ", ".join(m["athleteName"] for m in matches))

path = f"/api/athletes/{matches[0]['id']}"
athlete = get(path)
print(f"\n{athlete['athleteName']}: {len(athlete['scores'])} results")

for best in get(f"{path}/personal-bests"):
    if best["score"] != "--":
        print(f"  {best['eventName']}: {best['score']}")

ranks = get(f"{path}/ranks")
if ranks.get("pending"):
    print("Ranks are still being worked out. Try again in a minute.")
for rank in ranks["ranks"]:
    print(f"  #{rank['rank']} of {rank['fieldSize']} in {rank['className']}, {ranks['year']}")

totals = get(f"{path}/achievements")
print(f"  {totals['wins']} wins and {totals['podiums']} podiums in {totals['seasons']} seasons")
```

## TypeScript

```typescript
import { get, type Achievements, type Athlete, type AthleteMatch, type PersonalBest, type Ranks } from './nasga.ts';

const matches = await get<AthleteMatch[]>('/api/athletes/search', { q: process.argv[2] ?? '' });
const [match] = matches;
if (!match) throw new Error('No one by that name.');
if (matches.length > 1) {
  console.log('Several matches, using the first:', matches.map((m) => m.athleteName).join(', '));
}

const path = `/api/athletes/${match.id}`;
const athlete = await get<Athlete>(path);
console.log(`\n${athlete.athleteName}: ${athlete.scores.length} results`);

for (const best of await get<PersonalBest[]>(`${path}/personal-bests`)) {
  if (best.score !== '--') console.log(`  ${best.eventName}: ${best.score}`);
}

const ranks = await get<Ranks>(`${path}/ranks`);
if (ranks.pending) console.log('Ranks are still being worked out. Try again in a minute.');
for (const rank of ranks.ranks) {
  console.log(`  #${rank.rank} of ${rank.fieldSize} in ${rank.className}, ${ranks.year}`);
}

const totals = await get<Achievements>(`${path}/achievements`);
console.log(`  ${totals.wins} wins and ${totals.podiums} podiums in ${totals.seasons} seasons`);
```

## Node.js

```javascript
import { get } from './nasga.mjs';

const matches = await get('/api/athletes/search', { q: process.argv[2] ?? '' });
const [match] = matches;
if (!match) throw new Error('No one by that name.');
if (matches.length > 1) {
  console.log('Several matches, using the first:', matches.map((m) => m.athleteName).join(', '));
}

const path = `/api/athletes/${match.id}`;
const athlete = await get(path);
console.log(`\n${athlete.athleteName}: ${athlete.scores.length} results`);

for (const best of await get(`${path}/personal-bests`)) {
  if (best.score !== '--') console.log(`  ${best.eventName}: ${best.score}`);
}

const ranks = await get(`${path}/ranks`);
if (ranks.pending) console.log('Ranks are still being worked out. Try again in a minute.');
for (const rank of ranks.ranks) {
  console.log(`  #${rank.rank} of ${rank.fieldSize} in ${rank.className}, ${ranks.year}`);
}

const totals = await get(`${path}/achievements`);
console.log(`  ${totals.wins} wins and ${totals.podiums} podiums in ${totals.seasons} seasons`);
```

## C#

```csharp
var matches = (await Nasga.GetAsync($"/api/athletes/search?q={Uri.EscapeDataString(args[0])}")).AsArray();
if (matches.Count == 0) throw new Exception("No one by that name.");
if (matches.Count > 1)
    Console.WriteLine($"Several matches, using the first: {string.Join(", ", matches.Select(m => m!["athleteName"]))}");

var path = $"/api/athletes/{matches[0]!["id"]}";
var athlete = await Nasga.GetAsync(path);
Console.WriteLine($"\n{athlete["athleteName"]}: {athlete["scores"]!.AsArray().Count} results");

foreach (var best in (await Nasga.GetAsync($"{path}/personal-bests")).AsArray())
    if ((string?)best!["score"] != "--") Console.WriteLine($"  {best["eventName"]}: {best["score"]}");

var ranks = await Nasga.GetAsync($"{path}/ranks");
if ((bool?)ranks["pending"] == true) Console.WriteLine("Ranks are still being worked out. Try again in a minute.");
foreach (var rank in ranks["ranks"]!.AsArray())
    Console.WriteLine($"  #{rank!["rank"]} of {rank["fieldSize"]} in {rank["className"]}, {ranks["year"]}");

var totals = await Nasga.GetAsync($"{path}/achievements");
Console.WriteLine($"  {totals["wins"]} wins and {totals["podiums"]} podiums in {totals["seasons"]} seasons");
```

Give the name when you run it: `python example.py "jane doe"`.

## Tips

- Two athletes can share a name. Let a person choose, then store the `id`.
- If two records were combined, the old id answers `404` with `mergedInto`. Switch to that id.
- An athlete's page is `https://nasgascores.com/athletes/{id}`.

**Next:** [World records and organizations](05-reference-data.md)
